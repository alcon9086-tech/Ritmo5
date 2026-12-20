import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWeekdayStreak,
  computeAchievements,
  formatLocalDate,
  getMonthlySummary,
  getWeeklySummary,
} from './progressStats';
import { CompletedSession } from '../types/fitness';

function makeSession(date: string, weekday: 1 | 2 | 3 | 4 | 5, minutes = 30): CompletedSession {
  return {
    id: `s-${date}`,
    date,
    completedAt: `${date}T08:00:00.000Z`,
    weekday,
    routineTitle: 'Rutina de prueba',
    durationMinutes: minutes,
    exercisesCompleted: 5,
    totalExercises: 5,
    setsCompleted: 12,
    estimatedCalories: 180,
    location: 'home',
    level: 'intermediate',
  };
}

test('calculateWeekdayStreak counts consecutive scheduled weekdays ignoring weekend', () => {
  // Monday Dec 21, 2026
  const today = new Date(2026, 11, 21);
  const sessions = [
    makeSession('2026-12-17', 4), // Thursday
    makeSession('2026-12-18', 5), // Friday
    makeSession('2026-12-21', 1), // Monday
  ];
  assert.equal(calculateWeekdayStreak(sessions, [1, 2, 3, 4, 5], today), 3);
});

test('calculateWeekdayStreak preserves streak if today is not yet completed', () => {
  const today = new Date(2026, 11, 21); // Monday
  const sessions = [
    makeSession('2026-12-17', 4),
    makeSession('2026-12-18', 5),
  ];
  assert.equal(calculateWeekdayStreak(sessions, [1, 2, 3, 4, 5], today), 2);
});

test('weekly and monthly summaries aggregate completed sessions accurately', () => {
  const ref = new Date(2026, 11, 16); // Wed Dec 16, 2026
  const sessions = [
    makeSession('2026-12-14', 1, 25),
    makeSession('2026-12-15', 2, 35),
    makeSession('2026-12-01', 2, 40),
  ];
  const week = getWeeklySummary(sessions, [1, 2, 3, 4], ref);
  assert.equal(week.completedCount, 2);
  assert.equal(week.targetCount, 4);
  assert.equal(week.completionRate, 50);
  assert.equal(week.totalMinutes, 60);

  const month = getMonthlySummary(sessions, [1, 2, 3, 4], ref);
  assert.equal(month.completedSessions, 3);
  assert.equal(month.totalMinutes, 100);
  assert.equal(formatLocalDate(ref), '2026-12-16');

  const ach = computeAchievements(sessions, [1, 2, 3, 4], ref);
  assert.equal(ach.find((a) => a.id === 'first-step')?.unlocked, true);
  assert.equal(ach.find((a) => a.id === 'hundred-min')?.unlocked, true);
});
