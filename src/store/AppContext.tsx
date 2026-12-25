import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import {
  NudgeLog,
  UserSettings,
  WorkoutSession,
} from '../types/models';
import { getPalette, ThemePalette } from '../theme/tokens';
import { getTranslations, TranslationDict } from '../i18n/translations';
import { generateDemoSessions, toDateKey } from '../services/statsEngine';
import {
  ACTION_SNOOZE_1H,
  ACTION_START_WORKOUT,
  initNotifications,
  scheduleSnoozeOneHour,
  syncSmartCoachNotifications,
} from '../services/notificationsService';

const KEY_SETTINGS = '@pushpulse/settings_v1';
const KEY_SESSIONS = '@pushpulse/sessions_v1';
const KEY_NUDGE_LOG = '@pushpulse/nudge_log_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  onboardingCompleted: false,
  language: 'en',
  theme: 'dark',
  dailyTarget: 100,
  weeklyTarget: 500,
  defaultExerciseId: 'standard',
  defaultSetTarget: 30,
  restTimerSec: 60,
  debounceMs: 350,
  hapticsEnabled: true,
  soundEnabled: true,
  keepAwakeEnabled: true,
  fallbackWorkoutHour: 18,
  fallbackWorkoutMinute: 30,
  quietHoursStart: 22,
  quietHoursEnd: 7,
  notificationsEnabled: true,
  maxNudgesPerDay: 2,
  demoDataEnabled: false,
};

const DEFAULT_NUDGE_LOG: NudgeLog = {
  dateKey: toDateKey(new Date()),
  count: 0,
};

interface AppContextValue {
  hydrated: boolean;
  settings: UserSettings;
  sessions: WorkoutSession[];
  nudgeLog: NudgeLog;
  palette: ThemePalette;
  t: TranslationDict;
  activeExerciseId: string;
  setActiveExerciseId: (id: string) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  addSession: (session: WorkoutSession) => void;
  updateSession: (id: string, patch: Partial<WorkoutSession>) => void;
  deleteSession: (id: string) => void;
  toggleDemoData: (enabled: boolean) => void;
  resetAllData: () => Promise<void>;
  importSessions: (
    imported: WorkoutSession[],
    importedSettings?: Partial<UserSettings>
  ) => void;
  recordNudgeSent: () => void;
  refreshNotificationSchedule: () => Promise<{
    scheduledCount: number;
    nextTimeLabel: string | null;
  }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [nudgeLog, setNudgeLog] = useState<NudgeLog>(DEFAULT_NUDGE_LOG);
  const [activeExerciseId, setActiveExerciseId] = useState<string>(
    DEFAULT_SETTINGS.defaultExerciseId
  );

  // Hydrate from AsyncStorage
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [rawSettings, rawSessions, rawNudge] = await Promise.all([
          AsyncStorage.getItem(KEY_SETTINGS),
          AsyncStorage.getItem(KEY_SESSIONS),
          AsyncStorage.getItem(KEY_NUDGE_LOG),
        ]);

        if (!mounted) return;

        if (rawSettings) {
          const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) };
          setSettings(parsed);
          setActiveExerciseId(parsed.defaultExerciseId || 'standard');
        }
        if (rawSessions) {
          const parsedSessions = JSON.parse(rawSessions);
          if (Array.isArray(parsedSessions)) {
            setSessions(parsedSessions);
          }
        }
        if (rawNudge) {
          setNudgeLog(JSON.parse(rawNudge));
        }
      } catch {
        // Fallback cleanly to defaults
      } finally {
        if (mounted) setHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEY_SETTINGS, JSON.stringify(settings)).catch(() => {});
  }, [hydrated, settings]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEY_SESSIONS, JSON.stringify(sessions)).catch(() => {});
  }, [hydrated, sessions]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(KEY_NUDGE_LOG, JSON.stringify(nudgeLog)).catch(() => {});
  }, [hydrated, nudgeLog]);

  // Initialize notification categories and sync schedule on state changes
  useEffect(() => {
    if (!hydrated) return;
    initNotifications(settings.language)
      .then(() => syncSmartCoachNotifications(sessions, settings, nudgeLog))
      .catch(() => {});
  }, [hydrated, settings, sessions, nudgeLog]);

  // Listen to interactive notification responses (Snooze 1h / Start Workout)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const actionId = response.actionIdentifier;
        if (actionId === ACTION_SNOOZE_1H) {
          scheduleSnoozeOneHour(settings).catch(() => {});
          return;
        }
        if (
          actionId === ACTION_START_WORKOUT ||
          actionId === Notifications.DEFAULT_ACTION_IDENTIFIER
        ) {
          router.push('/(tabs)/train');
        }
      }
    );
    return () => sub.remove();
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const addSession = useCallback((session: WorkoutSession) => {
    setSessions((prev) => [session, ...prev]);
  }, []);

  const updateSession = useCallback(
    (id: string, patch: Partial<WorkoutSession>) => {
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
      );
    },
    []
  );

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const toggleDemoData = useCallback((enabled: boolean) => {
    if (enabled) {
      const demo = generateDemoSessions(new Date());
      setSessions((prev) => {
        const userOnly = prev.filter((s) => s.source !== 'demo');
        return [...userOnly, ...demo].sort(
          (a, b) =>
            new Date(b.completedAt).getTime() -
            new Date(a.completedAt).getTime()
        );
      });
      setSettings((prev) => ({ ...prev, demoDataEnabled: true }));
    } else {
      setSessions((prev) => prev.filter((s) => s.source !== 'demo'));
      setSettings((prev) => ({ ...prev, demoDataEnabled: false }));
    }
  }, []);

  const resetAllData = useCallback(async () => {
    const keptLang = settings.language;
    const keptTheme = settings.theme;
    const fresh: UserSettings = {
      ...DEFAULT_SETTINGS,
      onboardingCompleted: true,
      language: keptLang,
      theme: keptTheme,
    };
    setSessions([]);
    setSettings(fresh);
    setNudgeLog({ dateKey: toDateKey(new Date()), count: 0 });
    await AsyncStorage.multiRemove([KEY_SETTINGS, KEY_SESSIONS, KEY_NUDGE_LOG]).catch(
      () => {}
    );
  }, [settings.language, settings.theme]);

  const importSessions = useCallback(
    (imported: WorkoutSession[], importedSettings?: Partial<UserSettings>) => {
      setSessions((prev) => {
        const existingIds = new Set(prev.map((s) => s.id));
        const merged = [
          ...prev,
          ...imported.filter((item) => !existingIds.has(item.id)),
        ].sort(
          (a, b) =>
            new Date(b.completedAt).getTime() -
            new Date(a.completedAt).getTime()
        );
        return merged;
      });
      if (importedSettings) {
        setSettings((prev) => ({
          ...prev,
          ...importedSettings,
          onboardingCompleted: true,
        }));
      }
    },
    []
  );

  const recordNudgeSent = useCallback(() => {
    const todayKey = toDateKey(new Date());
    setNudgeLog((prev) => ({
      dateKey: todayKey,
      count: prev.dateKey === todayKey ? prev.count + 1 : 1,
      lastSentAt: new Date().toISOString(),
    }));
  }, []);

  const refreshNotificationSchedule = useCallback(() => {
    return syncSmartCoachNotifications(sessions, settings, nudgeLog);
  }, [sessions, settings, nudgeLog]);

  const palette = useMemo(() => getPalette(settings.theme), [settings.theme]);
  const t = useMemo(() => getTranslations(settings.language), [settings.language]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      settings,
      sessions,
      nudgeLog,
      palette,
      t,
      activeExerciseId,
      setActiveExerciseId,
      updateSettings,
      addSession,
      updateSession,
      deleteSession,
      toggleDemoData,
      resetAllData,
      importSessions,
      recordNudgeSent,
      refreshNotificationSchedule,
    }),
    [
      hydrated,
      settings,
      sessions,
      nudgeLog,
      palette,
      t,
      activeExerciseId,
      updateSettings,
      addSession,
      updateSession,
      deleteSession,
      toggleDemoData,
      resetAllData,
      importSessions,
      recordNudgeSent,
      refreshNotificationSchedule,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
