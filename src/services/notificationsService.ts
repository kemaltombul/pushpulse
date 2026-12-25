import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Language, NudgeLog, UserSettings, WorkoutSession } from '../types/models';
import { getTodayReps, computeStreaks } from './statsEngine';
import {
  canSendNudgeToday,
  formatHourMinute,
  learnWorkoutHabit,
  shiftOutOfQuietHours,
} from './coachEngine';

export const COACH_CATEGORY_ID = 'SMART_COACH_REMINDER';
export const ACTION_SNOOZE_1H = 'SNOOZE_1H';
export const ACTION_START_WORKOUT = 'START_WORKOUT';
const ANDROID_CHANNEL_ID = 'pushpulse-smart-coach';

let initialized = false;

export async function initNotifications(language: Language): Promise<void> {
  if (Platform.OS === 'web') return;

  if (!initialized) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    initialized = true;
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: language === 'tr' ? 'Akıllı Koç Hatırlatıcıları' : 'Smart Coach Nudges',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 180, 100, 180],
        lightColor: '#D4FF00',
      });
    }

    await Notifications.setNotificationCategoryAsync(COACH_CATEGORY_ID, [
      {
        identifier: ACTION_SNOOZE_1H,
        buttonTitle: language === 'tr' ? '1 Saat Ertele' : 'Snooze 1h',
        options: { opensAppToForeground: false },
      },
      {
        identifier: ACTION_START_WORKOUT,
        buttonTitle: language === 'tr' ? 'Antrenmana Başla' : 'Start Workout',
        options: { opensAppToForeground: true },
      },
    ]);
  } catch {
    // Graceful fallback when native notification categories are unsupported
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch {
    return false;
  }
}

export async function syncSmartCoachNotifications(
  sessions: WorkoutSession[],
  settings: UserSettings,
  nudgeLog: NudgeLog
): Promise<{ scheduledCount: number; nextTimeLabel: string | null }> {
  if (Platform.OS === 'web') {
    const habit = learnWorkoutHabit(sessions, settings);
    return {
      scheduledCount: settings.notificationsEnabled ? 1 : 0,
      nextTimeLabel: formatHourMinute(habit.hour, habit.minute),
    };
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!settings.notificationsEnabled) {
      return { scheduledCount: 0, nextTimeLabel: null };
    }

    const perms = await Notifications.getPermissionsAsync();
    if (!perms.granted) {
      return { scheduledCount: 0, nextTimeLabel: null };
    }

    const now = new Date();
    const habit = learnWorkoutHabit(sessions, settings);
    const safeHabit = shiftOutOfQuietHours(
      habit.hour,
      habit.minute,
      settings.quietHoursStart,
      settings.quietHoursEnd
    );

    const todayReps = getTodayReps(sessions, now);
    const remaining = Math.max(0, settings.dailyTarget - todayReps);
    const { currentStreak } = computeStreaks(sessions, now);
    const lang = settings.language;

    let scheduledCount = 0;

    // 1. Primary daily habit reminder at auto-learned (or fallback) workout hour
    await Notifications.scheduleNotificationAsync({
      content: {
        title:
          lang === 'tr'
            ? '⚡ PushPulse — Antrenman Zamanı'
            : '⚡ PushPulse — Training Window Open',
        body:
          remaining > 0
            ? lang === 'tr'
              ? `${formatHourMinute(safeHabit.hour, safeHabit.minute)} penceren açıldı — bugünkü hedefe ${remaining} tekrar kaldı!`
              : `Your ${formatHourMinute(safeHabit.hour, safeHabit.minute)} window is open — ${remaining} reps left to hit today’s target!`
            : lang === 'tr'
              ? 'Formunu koru — bugünkü şınav seansına hazır mısın?'
              : 'Stay sharp — ready for today’s push-up session?',
        categoryIdentifier: COACH_CATEGORY_ID,
        data: { route: '/(tabs)/train', kind: 'habit' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: safeHabit.hour,
        minute: safeHabit.minute,
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
    });
    scheduledCount += 1;

    // 2. Same-day Streak Protection alert (1h before quiet hours), strictly respecting max 2 nudges/day cap
    if (
      remaining > 0 &&
      currentStreak > 0 &&
      scheduledCount < settings.maxNudgesPerDay &&
      canSendNudgeToday(nudgeLog, settings.maxNudgesPerDay, now)
    ) {
      const protectHour = (settings.quietHoursStart + 23) % 24;
      const protectDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        protectHour,
        0,
        0
      );
      if (protectDate.getTime() > now.getTime() + 10 * 60_000) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title:
              lang === 'tr'
                ? `🔥 ${currentStreak} Günlük Serini Koru`
                : `🔥 Protect Your ${currentStreak}-Day Streak`,
            body:
              lang === 'tr'
                ? `Sessiz saatler başlamadan sadece ${remaining} tekrar kaldı. Hızlı bir setle serini kilitle!`
                : `Only ${remaining} reps left before quiet hours. Knock out a quick set to keep your streak alive!`,
            categoryIdentifier: COACH_CATEGORY_ID,
            data: { route: '/(tabs)/train', kind: 'streak' },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: protectDate,
            ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
          },
        });
        scheduledCount += 1;
      }
    }

    return {
      scheduledCount,
      nextTimeLabel: formatHourMinute(safeHabit.hour, safeHabit.minute),
    };
  } catch {
    return { scheduledCount: 0, nextTimeLabel: null };
  }
}

export async function scheduleSnoozeOneHour(
  settings: UserSettings
): Promise<Date | null> {
  const target = new Date(Date.now() + 60 * 60 * 1000);
  const safe = shiftOutOfQuietHours(
    target.getHours(),
    target.getMinutes(),
    settings.quietHoursStart,
    settings.quietHoursEnd
  );

  if (safe.shifted) {
    target.setHours(safe.hour, safe.minute, 0, 0);
    if (target.getTime() <= Date.now()) {
      target.setDate(target.getDate() + 1);
    }
  }

  if (Platform.OS === 'web') return target;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title:
          settings.language === 'tr'
            ? '⏰ PushPulse — Ertelenen Hatırlatıcı'
            : '⏰ PushPulse — Snoozed Reminder',
        body:
          settings.language === 'tr'
            ? '1 saatlik erteleme bitti — hızlı bir şınav setine ne dersin?'
            : 'Your 1-hour snooze is up — ready for a quick push-up set?',
        categoryIdentifier: COACH_CATEGORY_ID,
        data: { route: '/(tabs)/train', kind: 'snooze' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: target,
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
    });
    return target;
  } catch {
    return null;
  }
}

export async function triggerTestNotification(
  settings: UserSettings,
  remainingToday: number
): Promise<'sent' | 'web_preview' | 'denied'> {
  if (Platform.OS === 'web') {
    return 'web_preview';
  }

  const granted = await requestNotificationPermission();
  if (!granted) return 'denied';

  await initNotifications(settings.language);

  await Notifications.scheduleNotificationAsync({
    content: {
      title:
        settings.language === 'tr'
          ? '⚡ PushPulse Akıllı Koç (Test)'
          : '⚡ PushPulse Smart Coach (Test)',
      body:
        settings.language === 'tr'
          ? `Etkileşimli bildirim testi! Bugünkü hedefe ${remainingToday} tekrar kaldı — 1 Saat Ertele veya Antrenmana Başla.`
          : `Interactive coach test! ${remainingToday} reps left today — try Snooze 1h or Start Workout.`,
      categoryIdentifier: COACH_CATEGORY_ID,
      data: { route: '/(tabs)/train', kind: 'test' },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      repeats: false,
      ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
    },
  });

  return 'sent';
}
