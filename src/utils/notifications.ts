import { NotificationSettings, WeekdayIndex } from '../types/fitness';

export interface NextReminderResult {
  date: Date;
  formattedDate: string;
  formattedTime: string;
  msUntil: number;
  label: string;
}

const WEEKDAY_NAMES: Record<WeekdayIndex, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
};

/** Parses "HH:MM" safely into hours/minutes. */
export function parseTimeString(time: string): { hours: number; minutes: number } {
  const match = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { hours: 7, minutes: 30 };
  const hours = Math.max(0, Math.min(23, Number(match[1])));
  const minutes = Math.max(0, Math.min(59, Number(match[2])));
  return { hours, minutes };
}

/**
 * Calculates the next scheduled local notification date respecting
 * the user's selected Monday-Friday weekdays and exact local clock.
 */
export function getNextScheduledReminder(
  settings: NotificationSettings,
  selectedDays: WeekdayIndex[],
  now: Date = new Date()
): NextReminderResult | null {
  if (!settings.enabled || selectedDays.length === 0) return null;

  const { hours, minutes } = parseTimeString(settings.time);
  const allowed = new Set<WeekdayIndex>(selectedDays);

  for (let offset = 0; offset <= 7; offset++) {
    const candidate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
      hours,
      minutes,
      0,
      0
    );

    const jsDay = candidate.getDay();
    if (jsDay >= 1 && jsDay <= 5 && allowed.has(jsDay as WeekdayIndex)) {
      if (candidate.getTime() > now.getTime()) {
        const msUntil = candidate.getTime() - now.getTime();
        const isToday = offset === 0;
        const isTomorrow = offset === 1;
        const formattedDate = isToday
          ? 'Hoy'
          : isTomorrow
          ? 'Mañana'
          : WEEKDAY_NAMES[jsDay as WeekdayIndex];
        const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

        return {
          date: candidate,
          formattedDate,
          formattedTime,
          msUntil,
          label: `${formattedDate} · ${formattedTime}`,
        };
      }
    }
  }

  return null;
}

export function formatCountdown(msUntil: number): string {
  if (msUntil <= 0) return 'En unos segundos';
  const totalMinutes = Math.ceil(msUntil / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `en ${days} d ${hours} h`;
  }
  if (hours > 0) {
    return `en ${hours} h ${minutes} min`;
  }
  return `en ${minutes} min`;
}

export type BrowserNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const perm = await Notification.requestPermission();
    return perm;
  } catch {
    return 'denied';
  }
}

export async function triggerLocalNotification(
  title: string,
  body: string,
  tag: string = 'ritmo5-reminder'
): Promise<'system' | 'fallback'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'fallback';
  }
  if (Notification.permission !== 'granted') {
    return 'fallback';
  }

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, {
          body,
          tag,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          renotify: true,
        } as NotificationOptions);
        return 'system';
      }
    }
    new Notification(title, {
      body,
      tag,
      icon: '/pwa-192x192.png',
    });
    return 'system';
  } catch {
    return 'fallback';
  }
}

export function shouldTriggerNow(
  settings: NotificationSettings,
  selectedDays: WeekdayIndex[],
  now: Date
): boolean {
  if (!settings.enabled || selectedDays.length === 0) return false;
  const jsDay = now.getDay();
  if (jsDay < 1 || jsDay > 5) return false;
  if (!selectedDays.includes(jsDay as WeekdayIndex)) return false;

  const { hours, minutes } = parseTimeString(settings.time);
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  if (settings.lastSentDate === todayKey) return false;
  return now.getHours() === hours && now.getMinutes() === minutes;
}
