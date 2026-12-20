import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCountdown,
  getNextScheduledReminder,
  parseTimeString,
  shouldTriggerNow,
} from './notifications';
import { NotificationSettings } from '../types/fitness';

const baseSettings: NotificationSettings = {
  enabled: true,
  time: '07:30',
  startMessage: '¡Es hora de entrenar!',
  reminderMessage: 'No olvides tu objetivo.',
  completionMessage: '¡Buen trabajo!',
  soundEnabled: true,
};

test('parseTimeString parses valid HH:MM and falls back safely', () => {
  assert.deepEqual(parseTimeString('06:45'), { hours: 6, minutes: 45 });
  assert.deepEqual(parseTimeString('invalid'), { hours: 7, minutes: 30 });
});

test('getNextScheduledReminder respects selected weekdays and skips weekends', () => {
  // Friday Dec 18, 2026 09:00 local (after 07:30 reminder)
  const fridayMorning = new Date(2026, 11, 18, 9, 0, 0);
  const next = getNextScheduledReminder(baseSettings, [1, 3, 5], fridayMorning);
  assert.ok(next);
  assert.equal(next.date.getDay(), 1); // Next Monday Dec 21
  assert.equal(next.formattedTime, '07:30');
});

test('getNextScheduledReminder returns null when disabled', () => {
  const result = getNextScheduledReminder(
    { ...baseSettings, enabled: false },
    [1, 2, 3, 4, 5],
    new Date(2026, 11, 14, 6, 0, 0)
  );
  assert.equal(result, null);
});

test('shouldTriggerNow prevents duplicate same-day notifications', () => {
  const now = new Date(2026, 11, 14, 7, 30, 0); // Monday
  assert.equal(shouldTriggerNow(baseSettings, [1, 2, 3, 4, 5], now), true);
  assert.equal(
    shouldTriggerNow({ ...baseSettings, lastSentDate: '2026-12-14' }, [1, 2, 3, 4, 5], now),
    false
  );
  assert.equal(shouldTriggerNow(baseSettings, [2, 4], now), false);
});

test('formatCountdown prints clear Spanish labels', () => {
  assert.equal(formatCountdown(5 * 60000), 'en 5 min');
  assert.equal(formatCountdown(125 * 60000), 'en 2 h 5 min');
});
