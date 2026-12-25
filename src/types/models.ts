export type Language = 'en' | 'tr';
export type ThemeMode = 'dark' | 'light';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type MuscleGroupKey =
  | 'upperChest'
  | 'midLowerChest'
  | 'triceps'
  | 'frontDelts'
  | 'core';

export interface MuscleActivation {
  upperChest: number; // 0-100
  midLowerChest: number; // 0-100
  triceps: number; // 0-100
  frontDelts: number; // 0-100
  core: number; // 0-100
}

export interface BiomechanicsSpec {
  inclineDeg: number; // positive = incline (wall 70, bench 35), 0 = flat, negative = decline (-25)
  elbowAngleDeg: number; // e.g., 35 (tucked), 45 (neutral), 65 (wide)
  handSpacingRatio: number; // relative to shoulder width: 0.3 diamond, 1.0 standard, 1.6 wide
  handRotationDeg: number; // 0 normal, -45 pseudo-planche turned out, 35 diamond inward
  animationType:
    | 'wall'
    | 'incline'
    | 'knee'
    | 'standard'
    | 'wide'
    | 'diamond'
    | 'decline'
    | 'pike'
    | 'archer'
    | 'clap'
    | 'pseudoPlanche'
    | 'oneArm';
  spacingLabel: Record<Language, string>;
  inclineLabel: Record<Language, string>;
}

export interface ExerciseVariation {
  id: string;
  difficulty: DifficultyLevel;
  accentKey: 'emerald' | 'volt' | 'cyan' | 'amber' | 'violet' | 'coral';
  name: Record<Language, string>;
  shortName: Record<Language, string>;
  summary: Record<Language, string>;
  biomechanics: BiomechanicsSpec;
  muscles: MuscleActivation;
  formCues: Record<Language, string[]>;
  commonMistakes: Record<Language, string[]>;
  easierIds: string[];
  harderIds: string[];
}

export interface WorkoutSet {
  id: string;
  reps: number;
  restSec?: number;
  completedAt: string; // ISO timestamp
}

export interface WorkoutSession {
  id: string;
  exerciseId: string;
  totalReps: number;
  sets: WorkoutSet[];
  startedAt: string; // ISO timestamp
  completedAt: string; // ISO timestamp
  source: 'live' | 'manual' | 'demo' | 'imported';
  note?: string;
}

export interface UserSettings {
  onboardingCompleted: boolean;
  language: Language;
  theme: ThemeMode;
  dailyTarget: number;
  weeklyTarget: number;
  defaultExerciseId: string;
  defaultSetTarget: number;
  restTimerSec: number;
  debounceMs: number;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  keepAwakeEnabled: boolean;
  fallbackWorkoutHour: number; // 0-23
  fallbackWorkoutMinute: number; // 0-59
  quietHoursStart: number; // 0-23 (default 22)
  quietHoursEnd: number; // 0-23 (default 7)
  notificationsEnabled: boolean;
  maxNudgesPerDay: number; // default 2
  demoDataEnabled: boolean;
}

export interface CoachInsight {
  id: string;
  kind: 'overload' | 'streak' | 'pace' | 'habit';
  priority: number;
  tag: Record<Language, string>;
  title: Record<Language, string>;
  body: Record<Language, string>;
  ctaLabel?: Record<Language, string>;
  ctaExerciseId?: string;
  accentKey: 'volt' | 'coral' | 'cyan' | 'emerald';
}

export interface LearnedHabitWindow {
  hour: number;
  minute: number;
  source: 'learned' | 'fallback';
  sampleCount: number;
}

export interface NudgeLog {
  dateKey: string; // YYYY-MM-DD
  count: number;
  lastSentAt?: string;
}

export interface ExportPayload {
  version: number;
  exportedAt: string;
  settings: UserSettings;
  sessions: WorkoutSession[];
}
