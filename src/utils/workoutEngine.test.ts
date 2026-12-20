import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyRoutine,
  buildWeeklyPlan,
  getSuggestedWeekday,
} from './workoutEngine';

test('weekly plan produces distinct routines for Monday through Friday', () => {
  const plan = buildWeeklyPlan({
    goal: 'fitness',
    level: 'intermediate',
    location: 'home',
    sessionDuration: 30,
  });
  assert.equal(plan.length, 5);
  assert.deepEqual(
    plan.map((r) => r.weekday),
    [1, 2, 3, 4, 5]
  );
  const titles = new Set(plan.map((r) => r.title));
  assert.equal(titles.size, 5);
  for (const routine of plan) {
    assert.ok(routine.warmup.length >= 1, `${routine.dayName} needs warmup`);
    assert.ok(routine.main.length >= 3, `${routine.dayName} needs main exercises`);
    assert.ok(routine.cooldown.length >= 1, `${routine.dayName} needs cooldown`);
  }
});

test('routine adapts exercises for home vs gym location', () => {
  const home = buildDailyRoutine(1, {
    goal: 'strength',
    level: 'intermediate',
    location: 'home',
    sessionDuration: 45,
  });
  const gym = buildDailyRoutine(1, {
    goal: 'strength',
    level: 'intermediate',
    location: 'gym',
    sessionDuration: 45,
  });
  assert.notEqual(home.main[0].name, gym.main[0].name);
  assert.match(gym.main[0].equipmentLabel, /gimnasio/i);
  assert.match(home.main[0].equipmentLabel, /Casa/i);
});

test('advanced level increases volume over beginner level', () => {
  const beginner = buildDailyRoutine(2, {
    goal: 'fitness',
    level: 'beginner',
    location: 'home',
    sessionDuration: 30,
  });
  const advanced = buildDailyRoutine(2, {
    goal: 'fitness',
    level: 'advanced',
    location: 'home',
    sessionDuration: 45,
  });
  const begSets = beginner.main.reduce((s, e) => s + e.sets, 0);
  const advSets = advanced.main.reduce((s, e) => s + e.sets, 0);
  assert.ok(advSets > begSets);
});

test('20-minute duration trims main exercises for concise sessions', () => {
  const shortPlan = buildDailyRoutine(1, {
    goal: 'active',
    level: 'beginner',
    location: 'home',
    sessionDuration: 20,
  });
  assert.equal(shortPlan.main.length, 3);
  assert.ok(shortPlan.allExercises.length <= 5);
});

test('getSuggestedWeekday skips weekends and respects selected days', () => {
  assert.equal(getSuggestedWeekday([1, 3, 5], 0), 1); // Sunday -> Monday
  assert.equal(getSuggestedWeekday([1, 3, 5], 6), 1); // Saturday -> Monday
  assert.equal(getSuggestedWeekday([1, 3, 5], 2), 3); // Tuesday -> Wednesday
  assert.equal(getSuggestedWeekday([1, 3, 5], 3), 3); // Wednesday -> Wednesday
});
