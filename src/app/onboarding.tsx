import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useApp } from '../store/AppContext';
import { FONTS } from '../theme/tokens';
import { formatHourMinute } from '../services/coachEngine';
import { requestNotificationPermission } from '../services/notificationsService';

export default function OnboardingScreen() {
  const { settings, updateSettings, palette, t } = useApp();
  const [step, setStep] = useState<1 | 2>(1);

  const adjustDaily = (delta: number) => {
    const next = Math.max(10, Math.min(1000, settings.dailyTarget + delta));
    updateSettings({ dailyTarget: next });
  };

  const adjustWeekly = (delta: number) => {
    const next = Math.max(50, Math.min(7000, settings.weeklyTarget + delta));
    updateSettings({ weeklyTarget: next });
  };

  const cycleHour = (
    key: 'fallbackWorkoutHour' | 'quietHoursStart' | 'quietHoursEnd',
    delta: number
  ) => {
    const next = (settings[key] + delta + 24) % 24;
    updateSettings({ [key]: next });
  };

  const finishOnboarding = async () => {
    if (settings.notificationsEnabled) {
      await requestNotificationPermission();
    }
    updateSettings({ onboardingCompleted: true });
    router.replace('/(tabs)/train');
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top', 'bottom']}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* 2-Step Progress Bars */}
        <View style={styles.progressRow}>
          <View
            style={[styles.progressSeg, { backgroundColor: palette.volt }]}
          />
          <View
            style={[
              styles.progressSeg,
              {
                backgroundColor:
                  step === 2 ? palette.volt : palette.bgSurfaceAlt,
              },
            ]}
          />
        </View>

        {/* Header */}
        <View style={styles.headerBlock}>
          <Text style={[styles.stepTag, { color: palette.voltText }]}>
            {step === 1 ? t.onboarding.step1Tag : t.onboarding.step2Tag}
          </Text>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            {step === 1 ? t.onboarding.step1Title : t.onboarding.step2Title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            {step === 1 ? t.onboarding.step1Sub : t.onboarding.step2Sub}
          </Text>
        </View>

        {step === 1 ? (
          <>
            {/* Language Switcher */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.cardTag, { color: palette.textSecondary }]}>
                {t.onboarding.languageLabel}
              </Text>
              <View style={styles.pillRow}>
                {(
                  [
                    ['en', 'English (EN)'],
                    ['tr', 'Türkçe (TR)'],
                  ] as const
                ).map(([code, label]) => {
                  const active = settings.language === code;
                  return (
                    <Pressable
                      key={code}
                      onPress={() => updateSettings({ language: code })}
                      style={[
                        styles.selectPill,
                        {
                          backgroundColor: active
                            ? palette.voltSoft
                            : palette.bgSurfaceAlt,
                          borderColor: active
                            ? palette.volt
                            : palette.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          {
                            color: active
                              ? palette.voltText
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

            {/* Theme Switcher */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.cardTag, { color: palette.textSecondary }]}>
                {t.onboarding.themeLabel}
              </Text>
              <View style={styles.pillRow}>
                {(
                  [
                    ['dark', t.onboarding.darkTheme],
                    ['light', t.onboarding.lightTheme],
                  ] as const
                ).map(([mode, label]) => {
                  const active = settings.theme === mode;
                  return (
                    <Pressable
                      key={mode}
                      onPress={() => updateSettings({ theme: mode })}
                      style={[
                        styles.selectPill,
                        {
                          backgroundColor: active
                            ? palette.voltSoft
                            : palette.bgSurfaceAlt,
                          borderColor: active
                            ? palette.volt
                            : palette.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          {
                            color: active
                              ? palette.voltText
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

            {/* Daily & Weekly Targets */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.cardTag, { color: palette.textSecondary }]}>
                {t.onboarding.repTargetsLabel}
              </Text>

              {[
                {
                  label: t.onboarding.dailyGoal,
                  value: settings.dailyTarget,
                  stepAmt: 10,
                  onDelta: adjustDaily,
                },
                {
                  label: t.onboarding.weeklyGoal,
                  value: settings.weeklyTarget,
                  stepAmt: 50,
                  onDelta: adjustWeekly,
                },
              ].map((item) => (
                <View
                  key={item.label}
                  style={[
                    styles.stepperRow,
                    { backgroundColor: palette.bgSurfaceAlt },
                  ]}
                >
                  <View>
                    <Text
                      style={[
                        styles.stepperLabel,
                        { color: palette.textSecondary },
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Text
                      style={[
                        styles.stepperValue,
                        { color: palette.textPrimary },
                      ]}
                    >
                      {item.value} {t.common.repsUpper}
                    </Text>
                  </View>
                  <View style={styles.stepperBtns}>
                    <Pressable
                      onPress={() => item.onDelta(-item.stepAmt)}
                      style={[
                        styles.stepBtn,
                        {
                          backgroundColor: palette.bgSurface,
                          borderColor: palette.borderStrong,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.stepBtnText,
                          { color: palette.textPrimary },
                        ]}
                      >
                        −
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => item.onDelta(item.stepAmt)}
                      style={[
                        styles.stepBtn,
                        {
                          backgroundColor: palette.voltSoft,
                          borderColor: palette.volt,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.stepBtnText,
                          { color: palette.voltText },
                        ]}
                      >
                        +
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            {/* Coach Schedule & Quiet Hours */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.cardTag, { color: palette.textSecondary }]}>
                {t.onboarding.coachWindowLabel}
              </Text>

              {/* Fallback workout hour */}
              <View
                style={[
                  styles.stepperRow,
                  { backgroundColor: palette.bgSurfaceAlt },
                ]}
              >
                <View>
                  <Text
                    style={[
                      styles.stepperLabel,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {t.onboarding.fallbackTime}
                  </Text>
                  <Text
                    style={[styles.monoBig, { color: palette.textPrimary }]}
                  >
                    {formatHourMinute(
                      settings.fallbackWorkoutHour,
                      settings.fallbackWorkoutMinute
                    )}
                  </Text>
                  <Text style={[styles.microSub, { color: palette.textMuted }]}>
                    {t.onboarding.fallbackSub}
                  </Text>
                </View>
                <View style={styles.stepperBtns}>
                  <Pressable
                    onPress={() => cycleHour('fallbackWorkoutHour', -1)}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: palette.bgSurface,
                        borderColor: palette.borderStrong,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepBtnText,
                        { color: palette.textPrimary },
                      ]}
                    >
                      −
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => cycleHour('fallbackWorkoutHour', 1)}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: palette.voltSoft,
                        borderColor: palette.volt,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.stepBtnText, { color: palette.voltText }]}
                    >
                      +
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* Quiet Hours Start / End */}
              <View style={styles.quietGrid}>
                <View
                  style={[
                    styles.quietBox,
                    { backgroundColor: palette.bgSurfaceAlt },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepperLabel,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {t.settings.quietStart}
                  </Text>
                  <Text
                    style={[styles.monoBig, { color: palette.textPrimary }]}
                  >
                    {formatHourMinute(settings.quietHoursStart, 0)}
                  </Text>
                  <View style={styles.miniRow}>
                    <Pressable
                      onPress={() => cycleHour('quietHoursStart', -1)}
                      style={[
                        styles.miniBtn,
                        {
                          backgroundColor: palette.bgSurface,
                          borderColor: palette.borderStrong,
                        },
                      ]}
                    >
                      <Text style={{ color: palette.textPrimary }}>−1h</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => cycleHour('quietHoursStart', 1)}
                      style={[
                        styles.miniBtn,
                        {
                          backgroundColor: palette.bgSurface,
                          borderColor: palette.borderStrong,
                        },
                      ]}
                    >
                      <Text style={{ color: palette.textPrimary }}>+1h</Text>
                    </Pressable>
                  </View>
                </View>

                <View
                  style={[
                    styles.quietBox,
                    { backgroundColor: palette.bgSurfaceAlt },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepperLabel,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {t.settings.quietEnd}
                  </Text>
                  <Text
                    style={[styles.monoBig, { color: palette.textPrimary }]}
                  >
                    {formatHourMinute(settings.quietHoursEnd, 0)}
                  </Text>
                  <View style={styles.miniRow}>
                    <Pressable
                      onPress={() => cycleHour('quietHoursEnd', -1)}
                      style={[
                        styles.miniBtn,
                        {
                          backgroundColor: palette.bgSurface,
                          borderColor: palette.borderStrong,
                        },
                      ]}
                    >
                      <Text style={{ color: palette.textPrimary }}>−1h</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => cycleHour('quietHoursEnd', 1)}
                      style={[
                        styles.miniBtn,
                        {
                          backgroundColor: palette.bgSurface,
                          borderColor: palette.borderStrong,
                        },
                      ]}
                    >
                      <Text style={{ color: palette.textPrimary }}>+1h</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>

            {/* Notifications toggle */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <View style={styles.switchRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text
                    style={[
                      styles.switchTitle,
                      { color: palette.textPrimary },
                    ]}
                  >
                    {t.onboarding.enableNotifications}
                  </Text>
                  <Text
                    style={[
                      styles.microSub,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {t.onboarding.enableNotificationsSub}
                  </Text>
                </View>
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={(val) =>
                    updateSettings({ notificationsEnabled: val })
                  }
                  trackColor={{
                    false: palette.borderStrong,
                    true: palette.volt,
                  }}
                  thumbColor={palette.isDark ? '#090B0E' : '#FFFFFF'}
                />
              </View>
            </View>
          </>
        )}

        {/* Privacy badge */}
        <View
          style={[
            styles.privacyPill,
            {
              backgroundColor: palette.emeraldSoft,
              borderColor: `${palette.emerald}55`,
            },
          ]}
        >
          <Lock size={14} color={palette.emerald} />
          <Text style={[styles.privacyText, { color: palette.emerald }]}>
            {t.common.localOnly}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.footerRow}>
          {step === 2 && (
            <Pressable
              onPress={() => setStep(1)}
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Text
                style={[styles.secondaryBtnText, { color: palette.textPrimary }]}
              >
                {t.common.back}
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => (step === 1 ? setStep(2) : finishOnboarding())}
            style={[
              styles.primaryBtn,
              { backgroundColor: palette.primaryCtaBg },
            ]}
          >
            <Text
              style={[styles.primaryBtnText, { color: palette.primaryCtaText }]}
            >
              {step === 1 ? t.onboarding.continueBtn : t.onboarding.startBtn}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 16,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
  },
  progressSeg: {
    flex: 1,
    height: 4,
    borderRadius: 99,
  },
  headerBlock: {
    gap: 6,
  },
  stepTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 11,
    letterSpacing: 1,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  selectPill: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1.2,
    paddingVertical: 11,
    alignItems: 'center',
  },
  selectPillText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  stepperLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
  },
  stepperValue: {
    fontFamily: FONTS.displayBold,
    fontSize: 24,
    lineHeight: 28,
  },
  monoBig: {
    fontFamily: FONTS.monoBold,
    fontSize: 17,
    marginTop: 2,
  },
  microSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    marginTop: 2,
  },
  stepperBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBtn: {
    width: 38,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
  },
  quietGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  quietBox: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  miniRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  miniBtn: {
    flex: 1,
    borderRadius: 7,
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  privacyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  privacyText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  secondaryBtn: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 15,
  },
});
