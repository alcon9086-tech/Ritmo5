import { CompletedSession, UserProfile, WeekdayIndex } from '../types/fitness';
import { formatLocalDate, getWeekStartMonday } from './progressStats';

const STORAGE_KEYS = {
  users: 'ritmo5_users_v1',
  activeUserId: 'ritmo5_active_user_v1',
  sessionsPrefix: 'ritmo5_sessions_v1_',
};

export const DEFAULT_NOTIFICATIONS = {
  enabled: true,
  time: '07:30',
  startMessage: '¡Es hora de entrenar! Tu rutina de hoy está lista.',
  reminderMessage: 'No olvides cumplir tu objetivo de hoy.',
  completionMessage: '¡Buen trabajo! Has completado tu entrenamiento.',
  soundEnabled: true,
};

export function createDemoProfile(): UserProfile {
  return {
    id: 'demo-user-ritmo5',
    name: 'Sofía',
    email: 'sofia@ritmo5.app',
    goal: 'fitness',
    level: 'intermediate',
    selectedDays: [1, 2, 3, 4, 5],
    sessionDuration: 30,
    location: 'home',
    onboardingCompleted: true,
    notifications: { ...DEFAULT_NOTIFICATIONS },
    createdAt: new Date().toISOString(),
  };
}

/** Deterministic seed history for the demo user so charts & streaks are meaningful immediately. */
export function createDemoSessions(): CompletedSession[] {
  const today = new Date();
  const monday = getWeekStartMonday(today);
  const sessions: CompletedSession[] = [];

  const pastOffsets: { daysBack: number; weekday: WeekdayIndex; title: string; min: number; cal: number; sets: number }[] = [
    { daysBack: 7, weekday: 1, title: 'Cuerpo completo y fuerza', min: 32, cal: 195, sets: 14 },
    { daysBack: 6, weekday: 2, title: 'Piernas y glúteos', min: 29, cal: 180, sets: 13 },
    { daysBack: 5, weekday: 3, title: 'Abdomen y zona media', min: 24, cal: 145, sets: 12 },
    { daysBack: 4, weekday: 4, title: 'Tren superior', min: 31, cal: 188, sets: 13 },
    { daysBack: 3, weekday: 5, title: 'Resistencia y energía', min: 27, cal: 215, sets: 14 },
  ];

  // Add last week's completed Mon-Fri strictly relative to current Monday
  pastOffsets.forEach((item, idx) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() - (8 - item.weekday));
    sessions.push({
      id: `seed-prev-${idx}`,
      date: formatLocalDate(dt),
      completedAt: dt.toISOString(),
      weekday: item.weekday,
      routineTitle: item.title,
      durationMinutes: item.min,
      exercisesCompleted: 6,
      totalExercises: 6,
      setsCompleted: item.sets,
      estimatedCalories: item.cal,
      location: 'home',
      level: 'intermediate',
    });
  });

  // Add earlier weekdays of THIS week (all 5 on weekends so streak reflects full completed week)
  const jsToday = today.getDay();
  const maxDayThisWeek = jsToday === 0 || jsToday === 6 ? 5 : Math.min(jsToday - 1, 4);
  const titles: Record<WeekdayIndex, string> = {
    1: 'Cuerpo completo y fuerza',
    2: 'Piernas y glúteos',
    3: 'Abdomen y zona media',
    4: 'Tren superior',
    5: 'Resistencia y energía',
  };

  for (let wd = 1; wd <= maxDayThisWeek; wd++) {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + (wd - 1));
    sessions.push({
      id: `seed-curr-${wd}`,
      date: formatLocalDate(dt),
      completedAt: dt.toISOString(),
      weekday: wd as WeekdayIndex,
      routineTitle: titles[wd as WeekdayIndex],
      durationMinutes: 28 + (wd % 3) * 3,
      exercisesCompleted: 6,
      totalExercises: 6,
      setsCompleted: 13,
      estimatedCalories: 175 + wd * 8,
      location: 'home',
      level: 'intermediate',
    });
  }

  return sessions.sort((a, b) => b.date.localeCompare(a.date));
}

export function loadUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.users);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: UserProfile[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getActiveUserId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.activeUserId);
  } catch {
    return null;
  }
}

export function setActiveUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(STORAGE_KEYS.activeUserId, userId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.activeUserId);
    }
  } catch {
    // Ignore
  }
}

export function loadUserSessions(userId: string): CompletedSession[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.sessionsPrefix}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserSessions(userId: string, sessions: CompletedSession[]): void {
  try {
    localStorage.setItem(
      `${STORAGE_KEYS.sessionsPrefix}${userId}`,
      JSON.stringify(sessions)
    );
  } catch {
    // Ignore
  }
}

export function upsertUser(user: UserProfile): UserProfile[] {
  const existing = loadUsers();
  const idx = existing.findIndex((u) => u.id === user.id);
  const next = idx >= 0 ? existing.map((u, i) => (i === idx ? user : u)) : [...existing, user];
  saveUsers(next);
  return next;
}

export function exportBackupJson(user: UserProfile, sessions: CompletedSession[]): string {
  const safeUser = { ...user, passwordHash: undefined, passwordSalt: undefined };
  return JSON.stringify(
    {
      app: 'Ritmo5',
      exportedAt: new Date().toISOString(),
      version: 1,
      profile: safeUser,
      sessions,
    },
    null,
    2
  );
}
