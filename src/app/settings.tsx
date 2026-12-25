import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronLeft, Download, RotateCcw, Upload } from 'lucide-react-native';
import { useApp } from '../store/AppContext';
import { FONTS } from '../theme/tokens';
import { formatHourMinute } from '../services/coachEngine';
import {
  exportSessionsCsv,
  exportSessionsJson,
  pickAndParseImportFile,
} from '../services/dataPortability';

export default function SettingsScreen() {
  const {
    settings,
    sessions,
    palette,
    t,
    updateSettings,
    toggleDemoData,
    resetAllData,
    importSessions,
  } = useApp();

  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const showStatus = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner((c) => (c === msg ? null : c)), 3000);
  };

  const handleExportJson = async () => {
    try {
      await exportSessionsJson(sessions, settings);
      showStatus(t.settings.exportSuccess);
    } catch {
      showStatus(t.settings.importError);
    }
  };

  const handleExportCsv = async () => {
    try {
      await exportSessionsCsv(sessions);
      showStatus(t.settings.exportSuccess);
    } catch {
      showStatus(t.settings.importError);
    }
  };

  const handleImport = async () => {
    try {
      const result = await pickAndParseImportFile();
      if (!result) return;
      importSessions(result.sessions, result.settings);
      showStatus(`${t.settings.importSuccess} (${result.sessions.length})`);
    } catch {
      showStatus(t.settings.importError);
    }
  };

  const handleReset = () => {
    if (Platform.OS === 'web') {
      resetAllData();
      showStatus(t.common.done);
      return;
    }
    Alert.alert(t.settings.resetConfirmTitle, t.settings.resetConfirmBody, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.common.delete,
        style: 'destructive',
        onPress: () => {
          resetAllData();
        },
      },
    ]);
  };

  const stepValue = (
    key:
      | 'dailyTarget'
      | 'weeklyTarget'
      | 'defaultSetTarget'
      | 'restTimerSec'
      | 'debounceMs',
    delta: number,
    min: number,
    max: number
  ) => {
    const next = Math.max(min, Math.min(max, settings[key] + delta));
    updateSettings({ [key]: next });
  };

  const stepHour = (
    key: 'fallbackWorkoutHour' | 'quietHoursStart' | 'quietHoursEnd',
    delta: number
  ) => {
    updateSettings({ [key]: (settings[key] + delta + 24) % 24 });
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top', 'bottom']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color={palette.textPrimary} />
          <Text style={[styles.headerTitle, { color: palette.textPrimary }]}>
            {t.settings.title}
          </Text>
        </Pressable>
        <Text style={[styles.localTag, { color: palette.emerald }]}>
          {t.common.localBadge}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {statusBanner && (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: palette.voltSoft,
                borderColor: palette.volt,
              },
            ]}
          >
            <Text style={[styles.bannerText, { color: palette.voltText }]}>
              {statusBanner}
            </Text>
          </View>
        )}

        {/* APPEARANCE & LANGUAGE */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTag, { color: palette.textSecondary }]}>
            {t.settings.appearanceSection}
          </Text>

          <View style={styles.segRow}>
            <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>
              {t.settings.language}
            </Text>
            <View
              style={[
                styles.segWrap,
                { backgroundColor: palette.bgSurfaceAlt },
              ]}
            >
              {(['en', 'tr'] as const).map((lang) => {
                const act = settings.language === lang;
                return (
                  <Pressable
                    key={lang}
                    onPress={() => updateSettings({ language: lang })}
                    style={[
                      styles.segPill,
                      act && { backgroundColor: palette.primaryCtaBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segText,
                        {
                          color: act
                            ? palette.primaryCtaText
                            : palette.textSecondary,
                        },
                      ]}
                    >
                      {lang.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.segRow}>
            <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>
              {t.settings.theme}
            </Text>
            <View
              style={[
                styles.segWrap,
                { backgroundColor: palette.bgSurfaceAlt },
              ]}
            >
              {(
                [
                  ['dark', t.settings.dark],
                  ['light', t.settings.light],
                ] as const
              ).map(([mode, label]) => {
                const act = settings.theme === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => updateSettings({ theme: mode })}
                    style={[
                      styles.segPill,
                      act && { backgroundColor: palette.primaryCtaBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segText,
                        {
                          color: act
                            ? palette.primaryCtaText
                            : palette.textSecondary,
                        },
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* COUNTER & COACH PREFERENCES */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTag, { color: palette.textSecondary }]}>
            {t.settings.counterCoachSection}
          </Text>

          {[
            {
              label: t.settings.dailyGoal,
              val: `${settings.dailyTarget}`,
              minus: () => stepValue('dailyTarget', -10, 10, 1000),
              plus: () => stepValue('dailyTarget', 10, 10, 1000),
            },
            {
              label: t.settings.weeklyGoal,
              val: `${settings.weeklyTarget}`,
              minus: () => stepValue('weeklyTarget', -50, 50, 7000),
              plus: () => stepValue('weeklyTarget', 50, 50, 7000),
            },
            {
              label: t.settings.setTarget,
              val: `${settings.defaultSetTarget}`,
              minus: () => stepValue('defaultSetTarget', -5, 5, 200),
              plus: () => stepValue('defaultSetTarget', 5, 5, 200),
            },
            {
              label: t.settings.restTimer,
              val: `${settings.restTimerSec}s`,
              minus: () => stepValue('restTimerSec', -15, 15, 300),
              plus: () => stepValue('restTimerSec', 15, 15, 300),
            },
            {
              label: t.settings.debounce,
              val: `${settings.debounceMs}ms`,
              minus: () => stepValue('debounceMs', -50, 200, 700),
              plus: () => stepValue('debounceMs', 50, 200, 700),
            },
            {
              label: t.settings.fallbackHour,
              val: formatHourMinute(
                settings.fallbackWorkoutHour,
                settings.fallbackWorkoutMinute
              ),
              minus: () => stepHour('fallbackWorkoutHour', -1),
              plus: () => stepHour('fallbackWorkoutHour', 1),
            },
            {
              label: t.settings.quietStart,
              val: formatHourMinute(settings.quietHoursStart, 0),
              minus: () => stepHour('quietHoursStart', -1),
              plus: () => stepHour('quietHoursStart', 1),
            },
            {
              label: t.settings.quietEnd,
              val: formatHourMinute(settings.quietHoursEnd, 0),
              minus: () => stepHour('quietHoursEnd', -1),
              plus: () => stepHour('quietHoursEnd', 1),
            },
          ].map((row) => (
            <View key={row.label} style={styles.numRow}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>
                {row.label}
              </Text>
              <View style={styles.numControls}>
                <Pressable
                  onPress={row.minus}
                  style={[
                    styles.miniStep,
                    {
                      backgroundColor: palette.bgSurfaceAlt,
                      borderColor: palette.borderSubtle,
                    },
                  ]}
                >
                  <Text style={{ color: palette.textPrimary }}>−</Text>
                </Pressable>
                <Text style={[styles.monoVal, { color: palette.cyan }]}>
                  {row.val}
                </Text>
                <Pressable
                  onPress={row.plus}
                  style={[
                    styles.miniStep,
                    {
                      backgroundColor: palette.bgSurfaceAlt,
                      borderColor: palette.borderSubtle,
                    },
                  ]}
                >
                  <Text style={{ color: palette.textPrimary }}>+</Text>
                </Pressable>
              </View>
            </View>
          ))}

          <View style={[styles.divider, { backgroundColor: palette.borderSubtle }]} />

          {[
            {
              label: t.settings.haptics,
              val: settings.hapticsEnabled,
              onChange: (v: boolean) => updateSettings({ hapticsEnabled: v }),
            },
            {
              label: t.settings.audioTick,
              val: settings.soundEnabled,
              onChange: (v: boolean) => updateSettings({ soundEnabled: v }),
            },
            {
              label: t.settings.keepAwake,
              val: settings.keepAwakeEnabled,
              onChange: (v: boolean) => updateSettings({ keepAwakeEnabled: v }),
            },
            {
              label: t.settings.notifications,
              val: settings.notificationsEnabled,
              onChange: (v: boolean) =>
                updateSettings({ notificationsEnabled: v }),
            },
          ].map((sw) => (
            <View key={sw.label} style={styles.segRow}>
              <Text style={[styles.rowLabel, { color: palette.textPrimary }]}>
                {sw.label}
              </Text>
              <Switch
                value={sw.val}
                onValueChange={sw.onChange}
                trackColor={{ false: palette.borderStrong, true: palette.volt }}
                thumbColor={palette.isDark ? '#090B0E' : '#FFFFFF'}
              />
            </View>
          ))}
        </View>

        {/* DATA PORTABILITY (JSON / CSV) */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTag, { color: palette.textSecondary }]}>
            {t.settings.dataSection}
          </Text>
          <View style={styles.exportRow}>
            <Pressable
              onPress={handleExportJson}
              style={[
                styles.dataBtn,
                {
                  backgroundColor: palette.bgSurfaceAlt,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Download size={14} color={palette.voltText} />
              <Text style={[styles.dataBtnText, { color: palette.textPrimary }]}>
                {t.settings.exportJson}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleExportCsv}
              style={[
                styles.dataBtn,
                {
                  backgroundColor: palette.bgSurfaceAlt,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Download size={14} color={palette.cyan} />
              <Text style={[styles.dataBtnText, { color: palette.textPrimary }]}>
                {t.settings.exportCsv}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleImport}
              style={[
                styles.dataBtn,
                {
                  backgroundColor: palette.bgSurfaceAlt,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Upload size={14} color={palette.emerald} />
              <Text style={[styles.dataBtnText, { color: palette.textPrimary }]}>
                {t.settings.importFile}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* DEMO DATA & RESET */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.coralSoft,
              borderColor: `${palette.coral}66`,
            },
          ]}
        >
          <Text style={[styles.sectionTag, { color: palette.coral }]}>
            {t.settings.demoSection}
          </Text>

          <View style={styles.segRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.demoTitle, { color: palette.textPrimary }]}>
                {t.settings.loadDemoTitle}
              </Text>
              <Text style={[styles.demoSub, { color: palette.textSecondary }]}>
                {t.settings.loadDemoSub}
              </Text>
            </View>
            <Switch
              value={settings.demoDataEnabled}
              onValueChange={toggleDemoData}
              trackColor={{ false: palette.borderStrong, true: palette.volt }}
              thumbColor={palette.isDark ? '#090B0E' : '#FFFFFF'}
            />
          </View>

          <Pressable
            onPress={handleReset}
            style={[
              styles.resetBtn,
              {
                backgroundColor: palette.isDark ? '#2B1412' : '#FFE4DF',
                borderColor: `${palette.coral}88`,
              },
            ]}
          >
            <RotateCcw size={14} color={palette.coral} />
            <Text style={[styles.resetText, { color: palette.coral }]}>
              {t.settings.resetBtn}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push('/onboarding')}
          style={[
            styles.onboardingLink,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.rowLabel, { color: palette.textSecondary }]}>
            {t.settings.replayOnboarding}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  localTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 32,
    gap: 14,
  },
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  bannerText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  sectionTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  segRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    flexShrink: 1,
  },
  segWrap: {
    flexDirection: 'row',
    borderRadius: 9,
    padding: 3,
    gap: 4,
  },
  segPill: {
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  segText: {
    fontFamily: FONTS.sansBold,
    fontSize: 11.5,
  },
  numRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  numControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniStep: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monoVal: {
    fontFamily: FONTS.monoBold,
    fontSize: 12,
    minWidth: 54,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dataBtn: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dataBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    textAlign: 'center',
  },
  demoTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
  },
  demoSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 11,
    borderWidth: 1,
    paddingVertical: 11,
  },
  resetText: {
    fontFamily: FONTS.sansBold,
    fontSize: 12.5,
  },
  onboardingLink: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: 'center',
  },
});
