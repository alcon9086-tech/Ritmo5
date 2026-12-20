import { Achievement, CompletedSession, WeekdayIndex } from '../types/fitness';

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Returns Monday (00:00 local) of the week containing `ref`. */
export function getWeekStartMonday(ref: Date): Date {
  const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const jsDay = d.getDay(); // 0=Sun, 1=Mon..6=Sat
  const diff = jsDay === 0 ? -6 : 1 - jsDay;
  d.setDate(d.getDate() + diff);
  return d;
}

/** Consecutive training streak counting backwards through weekdays (ignoring weekends). */
export function calculateWeekdayStreak(
  sessions: CompletedSession[],
  selectedDays: WeekdayIndex[],
  today: Date = new Date()
): number {
  if (sessions.length === 0) return 0;

  const activeDays = new Set<WeekdayIndex>(
    selectedDays.length > 0 ? selectedDays : [1, 2, 3, 4, 5]
  );
  const completedDates = new Set(sessions.map((s) => s.date));

  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  // Check up to 120 calendar days backwards
  for (let i = 0; i < 120; i++) {
    const jsDay = cursor.getDay();
    if (jsDay >= 1 && jsDay <= 5) {
      const weekday = jsDay as WeekdayIndex;
      if (activeDays.has(weekday)) {
        const key = formatLocalDate(cursor);
        if (completedDates.has(key)) {
          streak += 1;
        } else if (i === 0) {
          // Today isn't completed yet — don't break yesterday's streak
        } else {
          break;
        }
      }
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export interface WeekSummary {
  weekStart: string;
  completedCount: number;
  targetCount: number;
  completionRate: number;
  totalMinutes: number;
  totalCalories: number;
  totalSets: number;
  dayStatuses: {
    weekday: WeekdayIndex;
    date: string;
    label: string;
    scheduled: boolean;
    completed: boolean;
    minutes: number;
  }[];
}

const SHORT_LABELS: Record<WeekdayIndex, string> = {
  1: 'Lun',
  2: 'Mar',
  3: 'Mié',
  4: 'Jue',
  5: 'Vie',
};

export function getWeeklySummary(
  sessions: CompletedSession[],
  selectedDays: WeekdayIndex[],
  referenceDate: Date = new Date()
): WeekSummary {
  const monday = getWeekStartMonday(referenceDate);
  const safeSelected = selectedDays.length > 0 ? selectedDays : [1, 2, 3, 4, 5];

  const dayStatuses = ([1, 2, 3, 4, 5] as WeekdayIndex[]).map((weekday) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + (weekday - 1));
    const dateKey = formatLocalDate(dayDate);
    const matches = sessions.filter((s) => s.date === dateKey);
    return {
      weekday,
      date: dateKey,
      label: SHORT_LABELS[weekday],
      scheduled: safeSelected.includes(weekday),
      completed: matches.length > 0,
      minutes: matches.reduce((sum, s) => sum + s.durationMinutes, 0),
    };
  });

  const weekDates = new Set(dayStatuses.map((d) => d.date));
  const weekSessions = sessions.filter((s) => weekDates.has(s.date));
  const completedScheduled = dayStatuses.filter((d) => d.scheduled && d.completed).length;
  const completedCount = Math.max(completedScheduled, weekStatusesCount(dayStatuses));
  const targetCount = safeSelected.length;

  return {
    weekStart: formatLocalDate(monday),
    completedCount,
    targetCount,
    completionRate: targetCount > 0 ? Math.min(100, Math.round((completedCount / targetCount) * 100)) : 0,
    totalMinutes: weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
    totalCalories: weekSessions.reduce((sum, s) => sum + s.estimatedCalories, 0),
    totalSets: weekSessions.reduce((sum, s) => sum + s.setsCompleted, 0),
    dayStatuses,
  };
}

function weekStatusesCount(days: { completed: boolean }[]): number {
  return days.filter((d) => d.completed).length;
}

export interface MonthlyBucket {
  label: string;
  completed: number;
  minutes: number;
}

export interface MonthSummary {
  monthLabel: string;
  completedSessions: number;
  targetSessions: number;
  completionRate: number;
  totalMinutes: number;
  totalCalories: number;
  averageDuration: number;
  weeklyBuckets: MonthlyBucket[];
}

export function getMonthlySummary(
  sessions: CompletedSession[],
  selectedDays: WeekdayIndex[],
  referenceDate: Date = new Date()
): MonthSummary {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

  const monthSessions = sessions.filter((s) => s.date.startsWith(monthPrefix));
  const completedSessions = monthSessions.length;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const safeSelected = new Set(selectedDays.length > 0 ? selectedDays : [1, 2, 3, 4, 5]);

  let targetSessions = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    const js = dt.getDay();
    if (js >= 1 && js <= 5 && safeSelected.has(js as WeekdayIndex)) {
      targetSessions += 1;
    }
  }

  const buckets: MonthlyBucket[] = [
    { label: 'Sem 1', completed: 0, minutes: 0 },
    { label: 'Sem 2', completed: 0, minutes: 0 },
    { label: 'Sem 3', completed: 0, minutes: 0 },
    { label: 'Sem 4', completed: 0, minutes: 0 },
  ];

  for (const s of monthSessions) {
    const dayNum = parseLocalDate(s.date).getDate();
    const idx = Math.min(3, Math.floor((dayNum - 1) / 7));
    buckets[idx].completed += 1;
    buckets[idx].minutes += s.durationMinutes;
  }

  const totalMinutes = monthSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalCalories = monthSessions.reduce((sum, s) => sum + s.estimatedCalories, 0);

  const monthLabel = referenceDate.toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });

  return {
    monthLabel: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
    completedSessions,
    targetSessions,
    completionRate:
      targetSessions > 0 ? Math.min(100, Math.round((completedSessions / targetSessions) * 100)) : 0,
    totalMinutes,
    totalCalories,
    averageDuration: completedSessions > 0 ? Math.round(totalMinutes / completedSessions) : 0,
    weeklyBuckets: buckets,
  };
}

export function computeAchievements(
  sessions: CompletedSession[],
  selectedDays: WeekdayIndex[],
  today: Date = new Date()
): Achievement[] {
  const streak = calculateWeekdayStreak(sessions, selectedDays, today);
  const week = getWeeklySummary(sessions, selectedDays, today);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  return [
    {
      id: 'first-step',
      title: 'Primer paso',
      description: 'Completa tu primer entrenamiento en Ritmo5.',
      unlocked: sessions.length >= 1,
      progressText: `${Math.min(sessions.length, 1)} / 1`,
    },
    {
      id: 'streak-3',
      title: 'Constancia de hierro',
      description: 'Alcanza una racha de 3 días programados seguidos.',
      unlocked: streak >= 3,
      progressText: `${Math.min(streak, 3)} / 3`,
    },
    {
      id: 'perfect-week',
      title: 'Semana perfecta',
      description: 'Completa todos tus días objetivo de la semana.',
      unlocked: week.targetCount > 0 && week.completedCount >= week.targetCount,
      progressText: `${week.completedCount} / ${week.targetCount}`,
    },
    {
      id: 'five-sessions',
      title: 'Ritmo consolidado',
      description: 'Suma 5 entrenamientos registrados.',
      unlocked: sessions.length >= 5,
      progressText: `${Math.min(sessions.length, 5)} / 5`,
    },
    {
      id: 'hundred-min',
      title: '100 minutos en movimiento',
      description: 'Acumula 100 minutos efectivos de ejercicio.',
      unlocked: totalMinutes >= 100,
      progressText: `${Math.min(totalMinutes, 100)} / 100 min`,
    },
  ];
}

export function getMotivationalMessage(streak: number, completedToday: boolean): string {
  if (completedToday && streak >= 5) {
    return '¡Imparable! Estás sosteniendo una racha sobresaliente esta semana.';
  }
  if (completedToday) {
    return '¡Buen trabajo! Has cumplido con tu objetivo de hoy.';
  }
  if (streak >= 3) {
    return `Llevas ${streak} días seguidos. Mantén el ritmo hoy.`;
  }
  return 'Una sesión bien hecha cambia el resto de tu día.';
}
