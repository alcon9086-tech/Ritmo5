import { useEffect, useState } from 'react';
import {
  Bell,
  Download,
  Dumbbell,
  Home,
  LogOut,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  CompletedSession,
  FitnessGoal,
  FitnessLevel,
  UserProfile,
  WeekdayIndex,
} from '../types/fitness';
import {
  BrowserNotificationPermission,
  formatCountdown,
  getNextScheduledReminder,
  getNotificationPermission,
  requestBrowserNotificationPermission,
  triggerLocalNotification,
} from '../utils/notifications';
import { exportBackupJson } from '../utils/storage';
import { GOAL_LABELS, LEVEL_LABELS } from '../utils/workoutEngine';
import { PWAInstallButton } from './PWAInstallButton';
import { StoreGuideSection } from './StoreGuideSection';

interface ProfileViewProps {
  user: UserProfile;
  sessions: CompletedSession[];
  onUpdateUser: (updated: UserProfile) => void;
  onNotifyToast: (message: string) => void;
  onLogout: () => void;
}

const WEEKDAYS: { id: WeekdayIndex; label: string }[] = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
];

const DURATIONS: (20 | 30 | 45 | 60)[] = [20, 30, 45, 60];

export function ProfileView({
  user,
  sessions,
  onUpdateUser,
  onNotifyToast,
  onLogout,
}: ProfileViewProps) {
  const [permission, setPermission] = useState<BrowserNotificationPermission>('default');
  const [testingNote, setTestingNote] = useState('');

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  const nextReminder = getNextScheduledReminder(user.notifications, user.selectedDays);

  const toggleDay = (day: WeekdayIndex) => {
    const exists = user.selectedDays.includes(day);
    if (exists && user.selectedDays.length === 1) {
      onNotifyToast('Debes mantener al menos un día de entrenamiento.');
      return;
    }
    const next = exists
      ? user.selectedDays.filter((d) => d !== day)
      : ([...user.selectedDays, day].sort((a, b) => a - b) as WeekdayIndex[]);
    onUpdateUser({ ...user, selectedDays: next });
  };

  const handleRequestPerm = async () => {
    const res = await requestBrowserNotificationPermission();
    setPermission(res);
    if (res === 'granted') {
      onNotifyToast('Notificaciones habilitadas en este dispositivo.');
    } else if (res === 'unsupported') {
      onNotifyToast('Tu navegador no soporta alertas del sistema; usaremos avisos internos.');
    } else {
      onNotifyToast('Permiso bloqueado. Revísalo en la configuración del navegador.');
    }
  };

  const handleTestNotification = async () => {
    const mode = await triggerLocalNotification(
      'Ritmo5 · Recordatorio de prueba',
      user.notifications.startMessage,
      'ritmo5-test'
    );
    if (mode === 'system') {
      setTestingNote('Notificación enviada al sistema del dispositivo.');
      onNotifyToast('Notificación de prueba enviada.');
    } else {
      setTestingNote('Mostrada dentro de la app (permiso del navegador no activo o vista embebida).');
      onNotifyToast(user.notifications.startMessage);
    }
  };

  const handleExport = () => {
    const content = exportBackupJson(user, sessions);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ritmo5-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotifyToast('Copia de seguridad descargada.');
  };

  const permLabel =
    permission === 'granted'
      ? 'Concedido'
      : permission === 'denied'
      ? 'Bloqueado'
      : permission === 'unsupported'
      ? 'No compatible'
      : 'Pendiente';

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Perfil y ajustes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user.name} · {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:self-auto"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>

      {/* Automatic notifications center */}
      <section
        id="notificaciones"
        aria-label="Notificaciones automáticas"
        className="rounded-3xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-[#C2410C]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Notificaciones automáticas
              </h2>
              <p className="text-xs text-slate-500">
                Hora local del dispositivo · Permiso del navegador: {permLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={user.notifications.enabled}
            aria-label="Activar o desactivar notificaciones automáticas"
            onClick={() =>
              onUpdateUser({
                ...user,
                notifications: {
                  ...user.notifications,
                  enabled: !user.notifications.enabled,
                },
              })
            }
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              user.notifications.enabled ? 'bg-[#C2410C]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                user.notifications.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="profile-time" className="block text-sm font-semibold text-slate-900">
              Hora exacta de entrenamiento
            </label>
            <input
              id="profile-time"
              type="time"
              value={user.notifications.time}
              onChange={(e) =>
                onUpdateUser({
                  ...user,
                  notifications: {
                    ...user.notifications,
                    time: e.target.value,
                    lastSentDate: undefined,
                  },
                })
              }
              className="mt-2 min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white px-4 font-mono text-lg font-semibold tabular-nums text-slate-900 outline-none focus:border-[#C2410C]"
            />
            {user.notifications.enabled && nextReminder ? (
              <p className="mt-2 text-xs text-slate-600">
                Próximo recordatorio: <strong>{nextReminder.label}</strong> (
                {formatCountdown(nextReminder.msUntil)})
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Recordatorios pausados actualmente.
              </p>
            )}
          </div>

          <div className="flex flex-col justify-end gap-2.5">
            {permission !== 'granted' && (
              <button
                type="button"
                onClick={handleRequestPerm}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Activar permiso del navegador
              </button>
            )}
            <button
              type="button"
              onClick={handleTestNotification}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
            >
              <Send className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
              Enviar notificación de prueba
            </button>
            {testingNote && (
              <p className="text-xs text-slate-600">{testingNote}</p>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
          <div>
            <label htmlFor="msg-start" className="block text-xs font-semibold text-slate-700">
              Mensaje a la hora de entrenar
            </label>
            <input
              id="msg-start"
              type="text"
              value={user.notifications.startMessage}
              onChange={(e) =>
                onUpdateUser({
                  ...user,
                  notifications: { ...user.notifications, startMessage: e.target.value },
                })
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 outline-none focus:border-[#C2410C]"
            />
          </div>
          <div>
            <label htmlFor="msg-complete" className="block text-xs font-semibold text-slate-700">
              Mensaje al completar la rutina
            </label>
            <input
              id="msg-complete"
              type="text"
              value={user.notifications.completionMessage}
              onChange={(e) =>
                onUpdateUser({
                  ...user,
                  notifications: { ...user.notifications, completionMessage: e.target.value },
                })
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 outline-none focus:border-[#C2410C]"
            />
          </div>
        </div>
      </section>

      {/* Training Preferences */}
      <section aria-label="Preferencias de entrenamiento" className="rounded-3xl border border-slate-200 bg-white p-6 space-y-6">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Preferencias del plan
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700">
              Tu nombre
            </label>
            <input
              id="profile-name"
              type="text"
              value={user.name}
              onChange={(e) => onUpdateUser({ ...user, name: e.target.value })}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 outline-none focus:border-[#C2410C]"
            />
          </div>

          <div>
            <label htmlFor="profile-goal" className="block text-xs font-semibold text-slate-700">
              Objetivo principal
            </label>
            <select
              id="profile-goal"
              value={user.goal}
              onChange={(e) => onUpdateUser({ ...user, goal: e.target.value as FitnessGoal })}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-[#C2410C]"
            >
              {(Object.keys(GOAL_LABELS) as FitnessGoal[]).map((k) => (
                <option key={k} value={k}>
                  {GOAL_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-slate-700">Nivel</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(Object.keys(LEVEL_LABELS) as FitnessLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateUser({ ...user, level: lvl })}
                  className={`min-h-[44px] rounded-xl border px-2 text-xs font-semibold transition-colors ${
                    user.level === lvl
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {LEVEL_LABELS[lvl]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">Lugar de entrenamiento</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateUser({ ...user, location: 'home' })}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                  user.location === 'home'
                    ? 'border-[#C2410C] bg-orange-50/80 text-[#9A3412]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                En casa
              </button>
              <button
                type="button"
                onClick={() => onUpdateUser({ ...user, location: 'gym' })}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                  user.location === 'gym'
                    ? 'border-[#C2410C] bg-orange-50/80 text-[#9A3412]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
                Gimnasio
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-slate-700">Días de entrenamiento (Lun – Vie)</p>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {WEEKDAYS.map((d) => {
                const active = user.selectedDays.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDay(d.id)}
                    className={`min-h-[46px] rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#C2410C] bg-[#C2410C] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">Duración deseada</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {DURATIONS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => onUpdateUser({ ...user, sessionDuration: min })}
                  className={`min-h-[46px] rounded-xl border font-mono text-xs font-semibold tabular-nums transition-colors ${
                    user.sessionDuration === min
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {min} min
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Install PWA + Export Backup */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Instalar aplicación
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Añade Ritmo5 a la pantalla de inicio de tu Android o iPhone para abrirla sin barra del navegador y usarla sin conexión.
          </p>
          <div className="mt-4">
            <PWAInstallButton variant="card" />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Respaldo de datos
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Descarga tu perfil y todo tu historial de entrenamientos en un archivo JSON local.
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Exportar historial JSON
          </button>
        </div>
      </div>

      {/* Store packaging guide */}
      <StoreGuideSection />
    </div>
  );
}
