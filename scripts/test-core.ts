import assert from 'node:assert/strict';
import { EXERCISES, getExerciseById } from '../src/data/exercises';
import {
  computeStreaks,
  generateDemoSessions,
  getHeatmapGrid,
  getLast7DaysSeries,
  getLast8WeeksSeries,
  getTodayReps,
} from '../src/services/statsEngine';
import {
  canSendNudgeToday,
  generateCoachInsights,
  isInQuietHours,
  learnWorkoutHabit,
  shiftOutOfQuietHours,
} from '../src/services/coachEngine';
import { TRANSLATIONS } from '../src/i18n/translations';
import { UserSettings } from '../src/types/models';

const baseSettings: UserSettings = {
  onboardingCompleted: true,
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
  demoDataEnabled: true,
};

// 1. Verify all 12 variations and bilingual completeness
assert.equal(EXERCISES.length, 12, 'Must have exactly 12 push-up variations');
assert.equal(EXERCISES.filter((e) => e.difficulty === 'beginner').length, 3);
assert.equal(EXERCISES.filter((e) => e.difficulty === 'intermediate').length, 5);
assert.equal(EXERCISES.filter((e) => e.difficulty === 'advanced').length, 4);
for (const ex of EXERCISES) {
  assert.ok(ex.name.en.length > 0 && ex.name.tr.length > 0, `Missing name for ${ex.id}`);
  assert.ok(ex.formCues.en.length >= 3 && ex.formCues.tr.length >= 3, `Missing cues for ${ex.id}`);
  assert.ok(ex.commonMistakes.en.length >= 2 && ex.commonMistakes.tr.length >= 2);
  for (const id of [...ex.easierIds, ...ex.harderIds]) {
    assert.equal(getExerciseById(id).id, id, `Broken progression link ${id} in ${ex.id}`);
  }
}

// 2. Verify EN & TR translation top-level key parity
assert.deepEqual(Object.keys(TRANSLATIONS.en).sort(), Object.keys(TRANSLATIONS.tr).sort());

// 3. Verify Demo Dataset, Streaks, Charts & Heatmap
const fixedNow = new Date(2026, 11, 25, 19, 0, 0);
const demo = generateDemoSessions(fixedNow);
assert.equal(demo.length, 18);
assert.equal(getTodayReps(demo, fixedNow), 85);
const streaks = computeStreaks(demo, fixedNow);
assert.equal(streaks.currentStreak, 12, 'Demo data should produce 12-day active streak');
assert.ok(streaks.bestStreak >= 12);

const d7 = getLast7DaysSeries(demo, 'tr', fixedNow);
assert.equal(d7.length, 7);
assert.equal(d7[6].reps, 85);

const w8 = getLast8WeeksSeries(demo, 'en', fixedNow);
assert.equal(w8.length, 8);

const heat = getHeatmapGrid(demo, 100, 12, fixedNow);
assert.equal(heat.length, 12);
assert.equal(heat[0].length, 7);

// 4. Verify Smart Coach Engine (Quiet Hours, Habit Learning, Max 2/day, Insights)
assert.equal(isInQuietHours(23, 22, 7), true);
assert.equal(isInQuietHours(2, 22, 7), true);
assert.equal(isInQuietHours(7, 22, 7), false);
assert.equal(isInQuietHours(18, 22, 7), false);

const shifted = shiftOutOfQuietHours(23, 30, 22, 7);
assert.equal(shifted.shifted, true);
assert.equal(shifted.hour, 7);

const learned = learnWorkoutHabit(demo, baseSettings);
assert.equal(learned.source, 'learned');
assert.equal(learned.hour, 18);
assert.equal(learned.sampleCount, 14);

const fallback = learnWorkoutHabit(demo.slice(0, 3), baseSettings);
assert.equal(fallback.source, 'fallback');
assert.equal(fallback.hour, 18);
assert.equal(fallback.minute, 30);

assert.equal(canSendNudgeToday({ dateKey: '2026-12-25', count: 1 }, 2, fixedNow), true);
assert.equal(canSendNudgeToday({ dateKey: '2026-12-25', count: 2 }, 2, fixedNow), false);
assert.equal(canSendNudgeToday({ dateKey: '2026-12-24', count: 2 }, 2, fixedNow), true);

const insights = generateCoachInsights(demo, baseSettings, fixedNow);
assert.ok(insights.some((i) => i.kind === 'overload'), 'Should detect progressive overload');
assert.ok(insights.some((i) => i.kind === 'streak'), 'Should include streak protection');
assert.ok(insights.some((i) => i.kind === 'pace'), 'Should include weekly pace');

console.log('ALL CORE ENGINE ASSERTIONS PASSED (12 variations, EN/TR, Stats, Heatmap, Smart Coach)');
