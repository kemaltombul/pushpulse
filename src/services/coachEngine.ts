import { getExerciseById } from '../data/exercises';
import {
  CoachInsight,
  LearnedHabitWindow,
  NudgeLog,
  UserSettings,
  WorkoutSession,
} from '../types/models';
import {
  computeStreaks,
  getTodayReps,
  getWeeklyReps,
  toDateKey,
} from './statsEngine';

export function formatHourMinute(hour: number, minute: number): string {
  return `${String(((hour % 24) + 24) % 24).padStart(2, '0')}:${String(
    Math.max(0, Math.min(59, Math.round(minute)))
  ).padStart(2, '0')}`;
}

/**
 * Checks whether a given hour (0-23) falls inside [quietStart, quietEnd).
 * Correctly handles overnight ranges like 22:00 - 07:00.
 */
export function isInQuietHours(
  hour: number,
  quietStart: number,
  quietEnd: number
): boolean {
  const h = ((hour % 24) + 24) % 24;
  const s = ((quietStart % 24) + 24) % 24;
  const e = ((quietEnd % 24) + 24) % 24;
  if (s === e) return false;
  if (s < e) {
    return h >= s && h < e;
  }
  // Overnight wrap (e.g. 22 -> 7)
  return h >= s || h < e;
}

/**
 * Shifts a target (hour, minute) out of quiet hours if needed.
 */
export function shiftOutOfQuietHours(
  hour: number,
  minute: number,
  quietStart: number,
  quietEnd: number
): { hour: number; minute: number; shifted: boolean } {
  if (!isInQuietHours(hour, quietStart, quietEnd)) {
    return { hour, minute, shifted: false };
  }
  return { hour: ((quietEnd % 24) + 24) % 24, minute: 5, shifted: true };
}

/**
 * Auto-learns the user's preferred workout hour from their most recent 7-14 sessions
 * using circular mean on time-of-day minutes. Falls back to manual preferred time when < 7 sessions.
 */
export function learnWorkoutHabit(
  sessions: WorkoutSession[],
  settings: UserSettings
): LearnedHabitWindow {
  const sorted = [...sessions]
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    )
    .slice(0, 14);

  if (sorted.length < 7) {
    return {
      hour: settings.fallbackWorkoutHour,
      minute: settings.fallbackWorkoutMinute,
      source: 'fallback',
      sampleCount: sorted.length,
    };
  }

  // Circular mean over 1440 minutes of day so midnight-adjacent times average smoothly
  let sinSum = 0;
  let cosSum = 0;
  for (const s of sorted) {
    const dt = new Date(s.completedAt);
    const mins = dt.getHours() * 60 + dt.getMinutes();
    const angle = (mins / 1440) * 2 * Math.PI;
    sinSum += Math.sin(angle);
    cosSum += Math.cos(angle);
  }

  let meanAngle = Math.atan2(sinSum / sorted.length, cosSum / sorted.length);
  if (meanAngle < 0) meanAngle += 2 * Math.PI;
  const meanMins = Math.round((meanAngle / (2 * Math.PI)) * 1440) % 1440;
  const rawHour = Math.floor(meanMins / 60);
  const rawMin = Math.round((meanMins % 60) / 5) * 5;
  const normHour = (rawHour + (rawMin >= 60 ? 1 : 0)) % 24;
  const normMin = rawMin >= 60 ? 0 : rawMin;

  const safe = shiftOutOfQuietHours(
    normHour,
    normMin,
    settings.quietHoursStart,
    settings.quietHoursEnd
  );

  return {
    hour: safe.hour,
    minute: safe.minute,
    source: 'learned',
    sampleCount: sorted.length,
  };
}

export function canSendNudgeToday(
  nudgeLog: NudgeLog,
  maxNudgesPerDay: number,
  now = new Date()
): boolean {
  const todayKey = toDateKey(now);
  if (nudgeLog.dateKey !== todayKey) return true;
  return nudgeLog.count < maxNudgesPerDay;
}

export function getNudgesSentToday(nudgeLog: NudgeLog, now = new Date()): number {
  return nudgeLog.dateKey === toDateKey(now) ? nudgeLog.count : 0;
}

/**
 * Generates contextual on-device Smart Coach insights:
 * 1) Progressive overload (consistent hits -> suggest +5 reps/set or next harder variation)
 * 2) Streak protection (active streak + daily goal not finished yet)
 * 3) Weekly volume pacing
 * 4) Habit learning status
 */
export function generateCoachInsights(
  sessions: WorkoutSession[],
  settings: UserSettings,
  now = new Date()
): CoachInsight[] {
  const insights: CoachInsight[] = [];
  const todayReps = getTodayReps(sessions, now);
  const weeklyReps = getWeeklyReps(sessions, now);
  const { currentStreak } = computeStreaks(sessions, now);
  const habit = learnWorkoutHabit(sessions, settings);

  // 1. Progressive Overload Detection (check last 6 sessions for dominant variation consistency)
  const recent = [...sessions]
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    )
    .slice(0, 8);

  const byEx = new Map<string, WorkoutSession[]>();
  for (const s of recent) {
    const arr = byEx.get(s.exerciseId) ?? [];
    arr.push(s);
    byEx.set(s.exerciseId, arr);
  }

  let overloadCandidate: {
    exerciseId: string;
    streakCount: number;
    avgSetReps: number;
  } | null = null;

  for (const [exId, list] of byEx.entries()) {
    const strongSessions = list.filter((s) => {
      const avgSet = s.sets.length > 0 ? s.totalReps / s.sets.length : s.totalReps;
      return avgSet >= Math.max(15, settings.defaultSetTarget - 2) || s.totalReps >= settings.dailyTarget * 0.85;
    });
    if (strongSessions.length >= 3) {
      const avgSetReps = Math.round(
        strongSessions.reduce(
          (acc, s) => acc + (s.sets.length > 0 ? s.totalReps / s.sets.length : s.totalReps),
          0
        ) / strongSessions.length
      );
      if (!overloadCandidate || strongSessions.length > overloadCandidate.streakCount) {
        overloadCandidate = {
          exerciseId: exId,
          streakCount: strongSessions.length,
          avgSetReps,
        };
      }
    }
  }

  if (overloadCandidate) {
    const currEx = getExerciseById(overloadCandidate.exerciseId);
    const nextHarderId = currEx.harderIds[0];
    const nextEx = nextHarderId ? getExerciseById(nextHarderId) : null;

    insights.push({
      id: 'coach-overload',
      kind: 'overload',
      priority: 1,
      accentKey: 'volt',
      tag: { en: 'PROGRESSIVE OVERLOAD', tr: 'AŞAMALI YÜKLENME' },
      title: nextEx
        ? {
            en: `Level up: +5 reps/set or ${nextEx.name.en}`,
            tr: `Seviye atla: +5 tekrar/set veya ${nextEx.name.tr}`,
          }
        : {
            en: `Add +5 reps per set on ${currEx.name.en}`,
            tr: `${currEx.name.tr} için set başına +5 tekrar ekle`,
          },
      body: nextEx
        ? {
            en: `You averaged ${overloadCandidate.avgSetReps} reps/set across ${overloadCandidate.streakCount} recent ${currEx.shortName.en} sessions. Ready to progress to ${nextEx.name.en}.`,
            tr: `Son ${overloadCandidate.streakCount} ${currEx.shortName.tr} seansında set başına ortalama ${overloadCandidate.avgSetReps} tekrar yaptın. ${nextEx.name.tr} geçişine hazırsın.`,
          }
        : {
            en: `Strong mastery across ${overloadCandidate.streakCount} recent sessions (${overloadCandidate.avgSetReps} reps/set avg). Push target volume +5 reps/set.`,
            tr: `Son ${overloadCandidate.streakCount} seansta yüksek istikrar (${overloadCandidate.avgSetReps} ort/set). Hedefi +5 tekrar artırmaya hazırsın.`,
          },
      ctaLabel: nextEx
        ? { en: `Try ${nextEx.shortName.en}`, tr: `${nextEx.shortName.tr} Dene` }
        : { en: 'Start Set', tr: 'Sete Başla' },
      ctaExerciseId: nextEx ? nextEx.id : currEx.id,
    });
  }

  // 2. Streak Protection Alert
  const remainingToday = Math.max(0, settings.dailyTarget - todayReps);
  if (remainingToday > 0) {
    const quietStr = formatHourMinute(settings.quietHoursStart, 0);
    insights.push({
      id: 'coach-streak',
      kind: 'streak',
      priority: 2,
      accentKey: 'coral',
      tag:
        currentStreak > 0
          ? {
              en: `STREAK PROTECTION • ${currentStreak}D`,
              tr: `SERİ KORUMA • ${currentStreak} GÜN`,
            }
          : { en: 'DAILY TARGET OPEN', tr: 'GÜNLÜK HEDEF AÇIK' },
      title: {
        en: `${remainingToday} reps left to lock in today’s goal`,
        tr: `Bugünkü hedefe ${remainingToday} tekrar kaldı`,
      },
      body:
        currentStreak > 0
          ? {
              en: `Complete ${remainingToday} more reps before ${quietStr} quiet hours to protect your ${currentStreak}-day streak.`,
              tr: `${currentStreak} günlük serini korumak için ${quietStr} sessiz saatlerden önce ${remainingToday} tekrar daha tamamla.`,
            }
          : {
              en: `One focused session before ${quietStr} starts a fresh streak toward your ${settings.dailyTarget}-rep daily goal.`,
              tr: `${quietStr} öncesi yapacağın kısa bir seans, ${settings.dailyTarget} tekrarlık günlük hedefin için yeni bir seri başlatır.`,
            },
      ctaLabel: { en: 'Knock Out a Set', tr: 'Hızlı Set Yap' },
      ctaExerciseId: settings.defaultExerciseId,
    });
  } else {
    insights.push({
      id: 'coach-goal-hit',
      kind: 'streak',
      priority: 2,
      accentKey: 'emerald',
      tag: { en: 'DAILY GOAL LOCKED', tr: 'GÜNLÜK HEDEF TAMAMLANDI' },
      title: {
        en: `${todayReps} / ${settings.dailyTarget} reps crushed today!`,
        tr: `Bugün ${todayReps} / ${settings.dailyTarget} tekrar tamamlandı!`,
      },
      body: {
        en: `Your ${Math.max(1, currentStreak)}-day streak is safe. Smart Coach won’t nag you for the rest of the day.`,
        tr: `${Math.max(1, currentStreak)} günlük serin güvende. Akıllı Koç bugün seni bir daha rahatsız etmeyecek.`,
      },
    });
  }

  // 3. Weekly Pace Insight
  const weeklyPct = Math.min(
    100,
    Math.round((weeklyReps / Math.max(1, settings.weeklyTarget)) * 100)
  );
  const weeklyLeft = Math.max(0, settings.weeklyTarget - weeklyReps);
  insights.push({
    id: 'coach-weekly',
    kind: 'pace',
    priority: 3,
    accentKey: 'cyan',
    tag: { en: `WEEKLY PACE • ${weeklyPct}%`, tr: `HAFTALIK TEMPO • %${weeklyPct}` },
    title:
      weeklyLeft === 0
        ? {
            en: `Weekly target (${settings.weeklyTarget} reps) achieved!`,
            tr: `Haftalık hedef (${settings.weeklyTarget} tekrar) tamamlandı!`,
          }
        : {
            en: `${weeklyReps} / ${settings.weeklyTarget} weekly reps logged`,
            tr: `Haftalık ${weeklyReps} / ${settings.weeklyTarget} tekrar kaydedildi`,
          },
    body:
      habit.source === 'learned'
        ? {
            en: `Next smart reminder is aligned to your learned ${formatHourMinute(habit.hour, habit.minute)} peak window (max ${settings.maxNudgesPerDay}/day).`,
            tr: `Bir sonraki akıllı hatırlatıcı, öğrenilen ${formatHourMinute(habit.hour, habit.minute)} saatine göre planlandı (günde max ${settings.maxNudgesPerDay}).`,
          }
        : {
            en: `Log ${Math.max(1, 7 - habit.sampleCount)} more sessions for Coach to auto-learn your natural workout hour (using ${formatHourMinute(habit.hour, habit.minute)} fallback).`,
            tr: `Koçun doğal antrenman saatini öğrenmesi için ${Math.max(1, 7 - habit.sampleCount)} seans daha kaydet (yedek saat: ${formatHourMinute(habit.hour, habit.minute)}).`,
          },
  });

  return insights.sort((a, b) => a.priority - b.priority);
}
