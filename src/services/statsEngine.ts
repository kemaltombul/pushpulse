import { WorkoutSession } from '../types/models';

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function getDailyRepsMap(sessions: WorkoutSession[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    const key = toDateKey(new Date(s.completedAt));
    map.set(key, (map.get(key) ?? 0) + s.totalReps);
  }
  return map;
}

export function getTodayReps(sessions: WorkoutSession[], now = new Date()): number {
  const todayKey = toDateKey(now);
  return getDailyRepsMap(sessions).get(todayKey) ?? 0;
}

export function getWeeklyReps(sessions: WorkoutSession[], now = new Date()): number {
  const map = getDailyRepsMap(sessions);
  const today = startOfLocalDay(now);
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    sum += map.get(toDateKey(addDays(today, -i))) ?? 0;
  }
  return sum;
}

export function getLifetimeReps(sessions: WorkoutSession[]): number {
  return sessions.reduce((acc, s) => acc + s.totalReps, 0);
}

export function computeStreaks(
  sessions: WorkoutSession[],
  now = new Date()
): { currentStreak: number; bestStreak: number } {
  const map = getDailyRepsMap(sessions);
  const activeDates = [...map.entries()]
    .filter(([, reps]) => reps > 0)
    .map(([k]) => k)
    .sort();

  if (activeDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  // Best streak over all recorded dates
  let bestStreak = 1;
  let running = 1;
  for (let i = 1; i < activeDates.length; i++) {
    const prev = new Date(`${activeDates[i - 1]}T00:00:00`);
    const curr = new Date(`${activeDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) {
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else if (diffDays > 1) {
      running = 1;
    }
  }

  // Current streak: check today first; if 0 today, check yesterday
  const today = startOfLocalDay(now);
  const todayKey = toDateKey(today);
  const yestKey = toDateKey(addDays(today, -1));

  let cursor: Date | null = null;
  if ((map.get(todayKey) ?? 0) > 0) {
    cursor = today;
  } else if ((map.get(yestKey) ?? 0) > 0) {
    cursor = addDays(today, -1);
  }

  let currentStreak = 0;
  while (cursor && (map.get(toDateKey(cursor)) ?? 0) > 0) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return { currentStreak, bestStreak: Math.max(bestStreak, currentStreak) };
}

export interface VolumePoint {
  key: string;
  label: string;
  reps: number;
  isCurrent: boolean;
}

const DAY_LABELS_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_LABELS_TR = ['P', 'Pt', 'S', 'Ç', 'Pe', 'C', 'Ct'];

export function getLast7DaysSeries(
  sessions: WorkoutSession[],
  lang: 'en' | 'tr',
  now = new Date()
): VolumePoint[] {
  const map = getDailyRepsMap(sessions);
  const today = startOfLocalDay(now);
  const labels = lang === 'tr' ? DAY_LABELS_TR : DAY_LABELS_EN;
  const out: VolumePoint[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i);
    const key = toDateKey(d);
    out.push({
      key,
      label: i === 0 ? (lang === 'tr' ? 'BGN' : 'TDY') : labels[d.getDay()],
      reps: map.get(key) ?? 0,
      isCurrent: i === 0,
    });
  }
  return out;
}

export function getLast8WeeksSeries(
  sessions: WorkoutSession[],
  lang: 'en' | 'tr',
  now = new Date()
): VolumePoint[] {
  const map = getDailyRepsMap(sessions);
  const today = startOfLocalDay(now);
  const out: VolumePoint[] = [];

  for (let w = 7; w >= 0; w--) {
    let weekSum = 0;
    const endDay = addDays(today, -w * 7);
    for (let d = 0; d < 7; d++) {
      weekSum += map.get(toDateKey(addDays(endDay, -d))) ?? 0;
    }
    out.push({
      key: `w-${w}`,
      label: w === 0 ? (lang === 'tr' ? 'BU H' : 'NOW') : `W-${w}`,
      reps: weekSum,
      isCurrent: w === 0,
    });
  }
  return out;
}

export interface HeatmapCell {
  dateKey: string;
  reps: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function getHeatmapGrid(
  sessions: WorkoutSession[],
  dailyTarget: number,
  weeks = 12,
  now = new Date()
): HeatmapCell[][] {
  const map = getDailyRepsMap(sessions);
  const today = startOfLocalDay(now);
  const totalDays = weeks * 7;
  const startDate = addDays(today, -(totalDays - 1));
  const target = Math.max(10, dailyTarget);

  const columns: HeatmapCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(startDate, w * 7 + d);
      const dateKey = toDateKey(date);
      const reps = map.get(dateKey) ?? 0;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (reps > 0) {
        const ratio = reps / target;
        if (ratio >= 1.15) level = 4;
        else if (ratio >= 0.85) level = 3;
        else if (ratio >= 0.45) level = 2;
        else level = 1;
      }
      col.push({ dateKey, reps, level });
    }
    columns.push(col);
  }
  return columns;
}

export function generateDemoSessions(now = new Date()): WorkoutSession[] {
  // Deterministic 18-day rich athletic history with a 12-day active streak and ~18:30 habit window
  const plan: {
    daysAgo: number;
    exerciseId: string;
    sets: number[];
    hour: number;
    minute: number;
    note?: string;
  }[] = [
    { daysAgo: 0, exerciseId: 'standard', sets: [32, 28, 25], hour: 18, minute: 32, note: 'Crisp tempo' },
    { daysAgo: 1, exerciseId: 'diamond', sets: [25, 25, 25, 25], hour: 18, minute: 24 },
    { daysAgo: 2, exerciseId: 'standard', sets: [35, 35, 35], hour: 18, minute: 38, note: 'Strong lockout' },
    { daysAgo: 3, exerciseId: 'decline', sets: [30, 30, 30, 20], hour: 18, minute: 28 },
    { daysAgo: 4, exerciseId: 'standard', sets: [34, 33, 33], hour: 18, minute: 41 },
    { daysAgo: 5, exerciseId: 'wide', sets: [28, 28, 24], hour: 18, minute: 19 },
    { daysAgo: 6, exerciseId: 'standard', sets: [35, 35, 35, 25], hour: 18, minute: 30 },
    { daysAgo: 7, exerciseId: 'diamond', sets: [26, 24, 25], hour: 18, minute: 35 },
    { daysAgo: 8, exerciseId: 'standard', sets: [32, 32, 36], hour: 18, minute: 22 },
    { daysAgo: 9, exerciseId: 'pike', sets: [18, 18, 18, 16], hour: 18, minute: 45 },
    { daysAgo: 10, exerciseId: 'standard', sets: [30, 30, 30, 15], hour: 18, minute: 27 },
    { daysAgo: 11, exerciseId: 'archer', sets: [16, 16, 16, 14], hour: 18, minute: 33 },
    // 1 rest day at daysAgo: 12 to show realistic streak boundary
    { daysAgo: 13, exerciseId: 'standard', sets: [30, 30, 30], hour: 18, minute: 20 },
    { daysAgo: 14, exerciseId: 'decline', sets: [25, 25, 25], hour: 18, minute: 40 },
    { daysAgo: 16, exerciseId: 'incline', sets: [30, 30, 30], hour: 18, minute: 15 },
    { daysAgo: 18, exerciseId: 'standard', sets: [25, 25, 25], hour: 18, minute: 30 },
    { daysAgo: 21, exerciseId: 'diamond', sets: [20, 20, 20], hour: 18, minute: 25 },
    { daysAgo: 25, exerciseId: 'standard', sets: [28, 26, 26], hour: 18, minute: 35 },
  ];

  const today = startOfLocalDay(now);
  return plan.map((item, idx) => {
    const d = addDays(today, -item.daysAgo);
    // Keep today's demo session timestamp in the past if current time is earlier than 18:32
    const safeHour =
      item.daysAgo === 0 && now.getHours() < item.hour
        ? Math.max(7, now.getHours() - 1)
        : item.hour;
    const completed = new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate(),
      safeHour,
      item.minute,
      0
    );
    const started = new Date(completed.getTime() - item.sets.length * 90_000);
    const totalReps = item.sets.reduce((a, b) => a + b, 0);

    return {
      id: `demo-session-${idx + 1}`,
      exerciseId: item.exerciseId,
      totalReps,
      sets: item.sets.map((reps, sIdx) => ({
        id: `demo-set-${idx + 1}-${sIdx + 1}`,
        reps,
        restSec: 60,
        completedAt: new Date(
          started.getTime() + (sIdx + 1) * 90_000
        ).toISOString(),
      })),
      startedAt: started.toISOString(),
      completedAt: completed.toISOString(),
      source: 'demo' as const,
      note: item.note,
    };
  });
}
