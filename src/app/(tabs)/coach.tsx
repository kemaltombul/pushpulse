import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BellRing, Clock, Settings, Zap } from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { FONTS, getAccentColors } from '../../theme/tokens';
import {
  formatHourMinute,
  generateCoachInsights,
  getNudgesSentToday,
  learnWorkoutHabit,
} from '../../services/coachEngine';
import { getTodayReps } from '../../services/statsEngine';
import {
  scheduleSnoozeOneHour,
  triggerTestNotification,
} from '../../services/notificationsService';

export default function CoachScreen() {
  const {
    settings,
    sessions,
    nudgeLog,
    palette,
    t,
    setActiveExerciseId,
    recordNudgeSent,
  } = useApp();

  const [feedback, setFeedback] = useState<string | null>(null);
  const lang = settings.language;

  const habit = useMemo(
    () => learnWorkoutHabit(sessions, settings),
    [sessions, settings]
  );
  const insights = useMemo(
    () => generateCoachInsights(sessions, settings),
    [sessions, settings]
  );
  const todayReps = useMemo(() => getTodayReps(sessions), [sessions]);
  const remainingToday = Math.max(0, settings.dailyTarget - todayReps);
  const nudgesToday = getNudgesSentToday(nudgeLog);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback((cur) => (cur === msg ? null : cur)), 3500);
  };

  const handleTestNotification = async () => {
    const result = await triggerTestNotification(settings, remainingToday);
    if (result === 'sent') {
      recordNudgeSent();
      showFeedback(t.coach.testSentBody);
    } else if (result === 'web_preview') {
      showFeedback(t.coach.testWebNotice);
    } else {
      showFeedback(t.coach.permissionNeeded);
    }
  };

  const handleSnooze1h = async () => {
    await scheduleSnoozeOneHour(settings);
    showFeedback(t.coach.snoozedMsg);
  };

  const handleStartFromCoach = (exerciseId?: string) => {
    if (exerciseId) {
      setActiveExerciseId(exerciseId);
    }
    router.navigate('/(tabs)/train');
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            {t.coach.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            {t.coach.subtitle}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View
            style={[
              styles.capBadge,
              {
                backgroundColor: palette.emeraldSoft,
                borderColor: `${palette.emerald}66`,
              },
            ]}
          >
            <Text style={[styles.capText, { color: palette.emerald }]}>
              {t.coach.maxNudgesBadge}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/settings')}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Settings size={17} color={palette.textSecondary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {feedback && (
          <View
            style={[
              styles.feedbackBanner,
              {
                backgroundColor: palette.voltSoft,
                borderColor: palette.volt,
              },
            ]}
          >
            <BellRing size={15} color={palette.voltText} />
            <Text style={[styles.feedbackText, { color: palette.voltText }]}>
              {feedback}
            </Text>
          </View>
        )}

        {/* Auto-Learned Workout Hour Banner */}
        <View
          style={[
            styles.habitCard,
            {
              backgroundColor: palette.isDark ? '#111B21' : palette.bgSurface,
              borderColor: `${palette.cyan}88`,
            },
          ]}
        >
          <View style={styles.habitTop}>
            <Text style={[styles.sectionTag, { color: palette.cyan }]}>
              {habit.source === 'learned'
                ? t.coach.learnedTitle
                : t.coach.fallbackTitle}
            </Text>
            <Text style={[styles.monoMuted, { color: palette.textSecondary }]}>
              {`${habit.sampleCount} ${t.coach.sessionsCount}`}
            </Text>
          </View>

          <View style={styles.habitValRow}>
            <Text style={[styles.habitTime, { color: palette.textPrimary }]}>
              {formatHourMinute(habit.hour, habit.minute)}
            </Text>
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.habitDetail, { color: palette.textSecondary }]}
              >
                {`${t.coach.quietSummary}: ${formatHourMinute(settings.quietHoursStart, 0)}–${formatHourMinute(settings.quietHoursEnd, 0)}`}
              </Text>
              <Text style={[styles.habitDetail, { color: palette.textMuted }]}>
                {`${t.coach.nudgesToday}: ${nudgesToday}/${settings.maxNudgesPerDay}`}
              </Text>
            </View>
          </View>
        </View>

        {/* Smart Coach Feed */}
        <Text style={[styles.feedLabel, { color: palette.textSecondary }]}>
          {t.coach.feedTitle}
        </Text>

        {insights.map((ins) => {
          const { fg, bg } = getAccentColors(palette, ins.accentKey);
          return (
            <View
              key={ins.id}
              style={[
                styles.insightCard,
                {
                  backgroundColor: bg,
                  borderColor: `${fg}66`,
                },
              ]}
            >
              <Text style={[styles.sectionTag, { color: fg }]}>
                {ins.tag[lang]}
              </Text>
              <Text
                style={[styles.insightTitle, { color: palette.textPrimary }]}
              >
                {ins.title[lang]}
              </Text>
              <Text
                style={[styles.insightBody, { color: palette.textSecondary }]}
              >
                {ins.body[lang]}
              </Text>

              {ins.ctaLabel && (
                <Pressable
                  onPress={() => handleStartFromCoach(ins.ctaExerciseId)}
                  style={[
                    styles.insightCta,
                    {
                      backgroundColor: palette.bgSurface,
                      borderColor: `${fg}88`,
                    },
                  ]}
                >
                  <Zap size={13} color={fg} />
                  <Text style={[styles.insightCtaText, { color: fg }]}>
                    {ins.ctaLabel[lang]}
                  </Text>
                </Pressable>
              )}
            </View>
          );
        })}

        {/* Interactive Native Notification Actions Card */}
        <View
          style={[
            styles.notifCard,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <View style={styles.habitTop}>
            <Text style={[styles.sectionTag, { color: palette.textSecondary }]}>
              {t.coach.notifPreviewTitle}
            </Text>
            <Text
              style={[
                styles.sectionTag,
                {
                  color: settings.notificationsEnabled
                    ? palette.voltText
                    : palette.textMuted,
                },
              ]}
            >
              {settings.notificationsEnabled
                ? `${formatHourMinute(habit.hour, habit.minute)} ${t.coach.scheduledLabel}`
                : t.coach.notifDisabledLabel}
            </Text>
          </View>

          <Text style={[styles.notifSample, { color: palette.textPrimary }]}>
            {`⚡ PushPulse: ${t.coach.notifBodySample}`}
          </Text>

          <View style={styles.notifActionRow}>
            <Pressable
              onPress={handleSnooze1h}
              style={[
                styles.notifBtn,
                {
                  backgroundColor: palette.bgSurfaceAlt,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <Clock size={13} color={palette.textSecondary} />
              <Text
                style={[
                  styles.notifBtnText,
                  { color: palette.textSecondary },
                ]}
              >
                {t.coach.snooze1h}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleStartFromCoach(settings.defaultExerciseId)}
              style={[
                styles.notifBtn,
                {
                  backgroundColor: palette.primaryCtaBg,
                  borderColor: palette.primaryCtaBg,
                },
              ]}
            >
              <Zap size={13} color={palette.primaryCtaText} />
              <Text
                style={[
                  styles.notifBtnText,
                  { color: palette.primaryCtaText },
                ]}
              >
                {t.coach.startWorkout}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Send Test Notification Trigger */}
        <Pressable
          onPress={handleTestNotification}
          style={[
            styles.testBtn,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.isDark
                ? palette.volt
                : palette.textPrimary,
            },
          ]}
        >
          <BellRing
            size={15}
            color={palette.isDark ? palette.volt : palette.textPrimary}
          />
          <Text
            style={[
              styles.testBtnText,
              { color: palette.isDark ? palette.volt : palette.textPrimary },
            ]}
          >
            {t.coach.sendTestBtn}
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
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 8,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: 22,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  capBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  capText: {
    fontFamily: FONTS.monoBold,
    fontSize: 9.5,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 28,
    gap: 12,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  feedbackText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    flex: 1,
  },
  habitCard: {
    borderRadius: 18,
    borderWidth: 1.2,
    padding: 14,
    gap: 8,
  },
  habitTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  sectionTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 9.5,
    letterSpacing: 0.7,
  },
  monoMuted: {
    fontFamily: FONTS.monoMedium,
    fontSize: 9.5,
  },
  habitValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  habitTime: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 42,
    lineHeight: 44,
  },
  habitDetail: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  feedLabel: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  insightCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  insightTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: 14.5,
    lineHeight: 19,
  },
  insightBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  insightCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  insightCtaText: {
    fontFamily: FONTS.sansBold,
    fontSize: 11.5,
  },
  notifCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  notifSample: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  notifActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  notifBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
  },
  notifBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.3,
    paddingVertical: 13,
  },
  testBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13.5,
  },
});
