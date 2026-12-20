import { EXERCISE_LIBRARY, WEEKDAYS_META } from '../data/exercises';
import {
  AdaptedExercise,
  DailyRoutine,
  ExerciseTemplate,
  FitnessGoal,
  FitnessLevel,
  TrainingLocation,
  WeekdayIndex,
} from '../types/fitness';

export interface RoutinePreferences {
  goal: FitnessGoal;
  level: FitnessLevel;
  location: TrainingLocation;
  sessionDuration: 20 | 30 | 45 | 60;
}

export const GOAL_LABELS: Record<FitnessGoal, string> = {
  fitness: 'Mejorar condición física',
  strength: 'Ganar fuerza',
  endurance: 'Desarrollar resistencia',
  active: 'Mantenerse activo',
};

export const LEVEL_LABELS: Record<FitnessLevel, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
};

export const LOCATION_LABELS: Record<TrainingLocation, string> = {
  home: 'En casa',
  gym: 'Gimnasio',
};

function selectExercisesForLocation(
  templates: ExerciseTemplate[],
  location: TrainingLocation
): ExerciseTemplate[] {
  const result: ExerciseTemplate[] = [];
  const seenBase = new Set<string>();

  for (const item of templates) {
    // Pair IDs like "mon-m1-home" / "mon-m1-gym" share base "mon-m1"
    const match = item.id.match(/^(.*)-(home|gym)$/);
    if (match) {
      const base = match[1];
      const variant = match[2];
      if (variant === location) {
        result.push(item);
        seenBase.add(base);
      } else if (location === 'gym' && variant === 'home') {
        // Only fall back if no gym variant exists
        const hasGym = templates.some((t) => t.id === `${base}-gym`);
        if (!hasGym && !seenBase.has(base)) {
          result.push(item);
          seenBase.add(base);
        }
      }
      continue;
    }
    result.push(item);
  }

  return result;
}

function adaptReps(
  template: ExerciseTemplate,
  level: FitnessLevel,
  goal: FitnessGoal
): { repsLabel: string; timedSeconds: number } {
  if (template.phase !== 'main') {
    return {
      repsLabel: template.baseReps,
      timedSeconds: template.timedSeconds ?? 45,
    };
  }

  if (template.isTimed) {
    const baseSec = template.timedSeconds ?? 35;
    let delta = 0;
    if (level === 'beginner') delta = -10;
    if (level === 'advanced') delta = 15;
    if (goal === 'endurance') delta += 10;
    const adjusted = Math.max(20, Math.min(75, baseSec + delta));
    return { repsLabel: `${adjusted} s`, timedSeconds: adjusted };
  }

  const numMatch = template.baseReps.match(/^(\d+)(.*)$/);
  if (!numMatch) {
    return { repsLabel: template.baseReps, timedSeconds: 40 };
  }

  let count = Number(numMatch[1]);
  const suffix = numMatch[2];

  if (level === 'beginner') count = Math.max(6, count - 2);
  if (level === 'advanced') count = count + 3;

  if (goal === 'strength') {
    count = Math.max(6, count - 2);
  } else if (goal === 'endurance') {
    count = count + 3;
  }

  return { repsLabel: `${count}${suffix}`, timedSeconds: 40 };
}

function adaptSets(
  template: ExerciseTemplate,
  level: FitnessLevel,
  sessionDuration: 20 | 30 | 45 | 60
): number {
  if (template.phase !== 'main') return 1;

  let sets = template.baseSets;

  if (level === 'beginner') sets = Math.max(2, sets - 1);
  if (level === 'advanced') sets = Math.min(5, sets + 1);

  if (sessionDuration <= 20) sets = Math.max(2, sets - 1);
  if (sessionDuration === 45) sets = Math.min(5, sets + 1);
  if (sessionDuration === 60) sets = Math.min(5, sets + 1);

  return sets;
}

function adaptRest(
  template: ExerciseTemplate,
  level: FitnessLevel,
  goal: FitnessGoal,
  sessionDuration: 20 | 30 | 45 | 60
): number {
  if (template.phase === 'cooldown') return 0;
  if (template.phase === 'warmup') return template.baseRestSeconds;

  let rest = template.baseRestSeconds;
  if (level === 'beginner') rest += 15;
  if (level === 'advanced') rest -= 10;
  if (goal === 'strength') rest += 15;
  if (goal === 'endurance') rest -= 15;
  if (sessionDuration <= 20) rest -= 10;

  return Math.max(20, Math.min(120, Math.round(rest / 5) * 5));
}

function estimateExerciseMinutes(ex: AdaptedExercise): number {
  const isPerSide = /por\s+(lado|pierna|brazo)/i.test(ex.repsLabel);
  const baseWorkSec = ex.isTimed ? ex.timedSeconds : isPerSide ? 55 : 44;
  const totalSec = ex.sets * (baseWorkSec + ex.restSeconds) + 45;
  return totalSec / 60;
}

export function buildDailyRoutine(
  weekday: WeekdayIndex,
  prefs: RoutinePreferences
): DailyRoutine {
  const meta = WEEKDAYS_META[weekday];
  const raw = EXERCISE_LIBRARY[weekday];
  const filtered = selectExercisesForLocation(raw, prefs.location);

  const adaptOne = (template: ExerciseTemplate): AdaptedExercise => {
    const sets = adaptSets(template, prefs.level, prefs.sessionDuration);
    const { repsLabel, timedSeconds } = adaptReps(template, prefs.level, prefs.goal);
    const restSeconds = adaptRest(template, prefs.level, prefs.goal, prefs.sessionDuration);

    return {
      id: template.id,
      name: template.name,
      phase: template.phase,
      animation: template.animation,
      muscles: template.muscles,
      instructions: template.instructions,
      tips: template.tips,
      equipmentLabel:
        template.equipment === 'gym' ? 'Equipamiento de gimnasio' : 'Peso corporal / Casa',
      sets,
      repsLabel,
      isTimed: template.isTimed,
      timedSeconds,
      restSeconds,
      estimatedCalories: Math.round(sets * template.caloriesPerSet),
    };
  };

  let allAdapted = filtered.map(adaptOne);

  // If 20-min preference and routine has > 6 items, keep warmup + first 3 main + cooldown
  if (prefs.sessionDuration === 20) {
    const warm = allAdapted.filter((e) => e.phase === 'warmup').slice(0, 1);
    const main = allAdapted.filter((e) => e.phase === 'main').slice(0, 3);
    const cool = allAdapted.filter((e) => e.phase === 'cooldown').slice(0, 1);
    allAdapted = [...warm, ...main, ...cool];
  }

  const warmup = allAdapted.filter((e) => e.phase === 'warmup');
  const main = allAdapted.filter((e) => e.phase === 'main');
  const cooldown = allAdapted.filter((e) => e.phase === 'cooldown');

  const computedMinutes = allAdapted.reduce((sum, e) => sum + estimateExerciseMinutes(e), 0);
  const estimatedMinutes = Math.max(12, Math.round(computedMinutes));
  const estimatedCalories = allAdapted.reduce((sum, e) => sum + e.estimatedCalories, 0);

  return {
    weekday,
    dayName: meta.dayName,
    shortDay: meta.shortDay,
    title: meta.title,
    focus: meta.focus,
    image: meta.image,
    description: meta.description,
    estimatedMinutes,
    estimatedCalories,
    warmup,
    main,
    cooldown,
    allExercises: allAdapted,
  };
}

export function buildWeeklyPlan(prefs: RoutinePreferences): DailyRoutine[] {
  const days: WeekdayIndex[] = [1, 2, 3, 4, 5];
  return days.map((d) => buildDailyRoutine(d, prefs));
}

export function getSuggestedWeekday(
  selectedDays: WeekdayIndex[],
  todayJsDay: number = new Date().getDay()
): WeekdayIndex {
  const safeDays: WeekdayIndex[] =
    selectedDays.length > 0 ? [...selectedDays].sort((a, b) => a - b) : [1, 2, 3, 4, 5];

  // JS getDay(): 0=Sun, 1=Mon ... 6=Sat
  if (todayJsDay >= 1 && todayJsDay <= 5) {
    const weekday = todayJsDay as WeekdayIndex;
    if (safeDays.includes(weekday)) return weekday;
    const next = safeDays.find((d) => d > weekday);
    return next ?? safeDays[0];
  }

  // Weekend -> next scheduled weekday starting Monday
  return safeDays[0];
}
