export type FitnessGoal =
  | 'fitness'
  | 'strength'
  | 'endurance'
  | 'active';

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';

export type TrainingLocation = 'home' | 'gym';

/** 1 = Monday ... 5 = Friday */
export type WeekdayIndex = 1 | 2 | 3 | 4 | 5;

export type AppTab = 'home' | 'routines' | 'workout' | 'progress' | 'profile';

export type ExercisePhase = 'warmup' | 'main' | 'cooldown';

export type ExerciseAnimationKey =
  | 'squat'
  | 'lunge'
  | 'press'
  | 'plank'
  | 'hinge'
  | 'crunch'
  | 'climber'
  | 'jack'
  | 'stretch'
  | 'pushup'
  | 'row'
  | 'bridge'
  | 'calf'
  | 'curl';

export interface NotificationSettings {
  enabled: boolean;
  time: string; // "HH:MM" in local device time
  startMessage: string;
  reminderMessage: string;
  completionMessage: string;
  soundEnabled: boolean;
  lastSentDate?: string; // "YYYY-MM-DD" to avoid duplicate same-day alerts
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  passwordSalt?: string;
  goal: FitnessGoal;
  level: FitnessLevel;
  selectedDays: WeekdayIndex[];
  sessionDuration: 20 | 30 | 45 | 60;
  location: TrainingLocation;
  onboardingCompleted: boolean;
  notifications: NotificationSettings;
  createdAt: string;
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  phase: ExercisePhase;
  animation: ExerciseAnimationKey;
  muscles: string;
  instructions: string[];
  tips: string;
  equipment: 'none' | 'gym';
  baseSets: number;
  baseReps: string; // e.g., "12", "40 s", "10 por pierna"
  isTimed: boolean;
  timedSeconds?: number;
  baseRestSeconds: number;
  caloriesPerSet: number;
}

export interface AdaptedExercise {
  id: string;
  name: string;
  phase: ExercisePhase;
  animation: ExerciseAnimationKey;
  muscles: string;
  instructions: string[];
  tips: string;
  equipmentLabel: string;
  sets: number;
  repsLabel: string;
  isTimed: boolean;
  timedSeconds: number;
  restSeconds: number;
  estimatedCalories: number;
}

export interface DailyRoutine {
  weekday: WeekdayIndex;
  dayName: string;
  shortDay: string;
  title: string;
  focus: string;
  image: string;
  description: string;
  estimatedMinutes: number;
  estimatedCalories: number;
  warmup: AdaptedExercise[];
  main: AdaptedExercise[];
  cooldown: AdaptedExercise[];
  allExercises: AdaptedExercise[];
}

export interface CompletedSession {
  id: string;
  date: string; // "YYYY-MM-DD" local date
  completedAt: string; // ISO timestamp
  weekday: WeekdayIndex;
  routineTitle: string;
  durationMinutes: number;
  exercisesCompleted: number;
  totalExercises: number;
  setsCompleted: number;
  estimatedCalories: number;
  location: TrainingLocation;
  level: FitnessLevel;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}
