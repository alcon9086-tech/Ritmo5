import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  Target,
} from 'lucide-react';
import {
  CompletedSession,
  DailyRoutine,
  UserProfile,
  WeekdayIndex,
} from '../types/fitness';
import {
  formatCountdown,
  getNextScheduledReminder,
} from '../utils/notifications';
import {
  calculateWeekdayStreak,
  formatLocalDate,
  getMotivationalMessage,
  getWeeklySummary,
} from '../utils/progressStats';
import { GOAL_LABELS, LEVEL_LABELS, LOCATION_LABELS } from '../utils/workoutEngine';
import { RoutineImage } from './RoutineImage';

interface HomeViewProps {
  user: UserProfile;
  todayRoutine: DailyRoutine;
  weeklyPlan: DailyRoutine[];
  sessions: CompletedSession[];
  onStartWorkout: (weekday: WeekdayIndex) => void;
  onSelectRoutineDay: (weekday: WeekdayIndex) => void;
  onOpenNotifications: () => void;
}

export function HomeView({
  user,
  todayRoutine,
  weeklyPlan,
  sessions,
  onStartWorkout,
  onSelectRoutineDay,
  onOpenNotifications,
}: HomeViewProps) {
  const now = new Date();
  const todayStr = formatLocalDate(now);
  const completedToday = sessions.some((s) => s.date === todayStr);
  const streak = calculateWeekdayStreak(sessions, user.selectedDays, now);
  const week = getWeeklySummary(sessions, user.selectedDays, now);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const nextReminder = getNextScheduledReminder(user.notifications, user.selectedDays, now);

  const greetingDate = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const formattedDate = greetingDate.charAt(0).toUpperCase() + greetingDate.slice(1);
  const motivation = getMotivationalMessage(streak, completedToday);

  return (
    <div className="animate-fade-up space-y-5">
      {/* Greeting row */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {formattedDate} · {GOAL_LABELS[user.goal]}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Hola, {user.name}
          </h1>
        </div>
        <p className="text-sm text-slate-600 sm:text-right">{motivation}</p>
      </div>

      {/* Dominant Hero Split: Today's Routine */}
      <section
        aria-label="Entrenamiento del día"
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="relative h-56 sm:h-64 lg:col-span-6 lg:h-full lg:min-h-[296px]">
            <RoutineImage
              src={todayRoutine.image}
              alt={todayRoutine.title}
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-slate-950/10" />
            <div className="absolute bottom-4 left-5 right-5 text-white lg:hidden">
              <p className="text-xs font-medium text-orange-300">
                {todayRoutine.dayName} · {todayRoutine.focus}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold text-balance">
                {todayRoutine.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6">
            <div>
              <p className="hidden text-xs font-semibold text-[#C2410C] lg:block">
                {todayRoutine.dayName} · {todayRoutine.focus}
                {completedToday ? ' · Completado hoy' : ''}
              </p>
              <h2 className="hidden font-display text-3xl font-bold leading-tight text-slate-900 lg:mt-2 lg:block text-balance">
                {todayRoutine.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 lg:mt-2.5 lg:text-base">
                {todayRoutine.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-700">
                <span className="font-mono font-semibold tabular-nums">
                  {todayRoutine.estimatedMinutes} min
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{LEVEL_LABELS[user.level]}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{LOCATION_LABELS[user.location]}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="font-mono tabular-nums">
                  {todayRoutine.allExercises.length} ejercicios
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className="whitespace-nowrap">Calentamiento ({todayRoutine.warmup.length})</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Principal ({todayRoutine.main.length})</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Calma ({todayRoutine.cooldown.length})</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => onStartWorkout(todayRoutine.weekday)}
                className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                {completedToday ? 'Repetir rutina de hoy' : 'Comenzar rutina'}
              </button>
              <button
                type="button"
                onClick={() => onSelectRoutineDay(todayRoutine.weekday)}
                className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
              >
                Ver ejercicios
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-metric KPI strip below hero */}
      <section aria-label="Resumen de actividad" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Flame className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
            <span>Racha actual</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 sm:text-3xl">
            {streak} {streak === 1 ? 'día' : 'días'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Target className="h-4 w-4 text-[#047857]" aria-hidden="true" />
            <span>Esta semana</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 sm:text-3xl">
            {week.completedCount}/{week.targetCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <span>Minutos totales</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 sm:text-3xl">
            {totalMinutes} min
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Calendar className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <span>Sesiones</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 sm:text-3xl">
            {sessions.length}
          </p>
        </div>
      </section>

      {/* Weekly Monday-Friday quick strip + Notification card */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section
          aria-label="Calendario de lunes a viernes"
          className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-8"
        >
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Tu semana (Lun – Vie)
            </h3>
            <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
              {week.completionRate}% completado
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
            {week.dayStatuses.map((day) => {
              const routine = weeklyPlan.find((r) => r.weekday === day.weekday);
              const isToday = day.weekday === todayRoutine.weekday;
              return (
                <button
                  key={day.weekday}
                  type="button"
                  onClick={() => onSelectRoutineDay(day.weekday)}
                  className={`flex min-h-[96px] flex-col items-center justify-between rounded-2xl border p-3 text-center transition-colors ${
                    day.completed
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : isToday
                      ? 'border-[#C2410C] bg-orange-50/50 text-slate-900'
                      : day.scheduled
                      ? 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                      : 'border-slate-100 bg-slate-50 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-semibold">{day.label}</span>
                  <div className="my-1">
                    {day.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-[#047857]" aria-label="Completado" />
                    ) : (
                      <span className="font-mono text-xs tabular-nums">
                        {routine ? `${routine.estimatedMinutes}m` : '—'}
                      </span>
                    )}
                  </div>
                  <span className="truncate text-[11px] font-medium">
                    {day.completed ? 'Hecho' : day.scheduled ? 'Activo' : 'Desc.'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Próximo recordatorio"
          className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-4"
        >
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <Bell className="h-5 w-5 text-[#C2410C]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold">Recordatorio</h3>
            </div>
            {user.notifications.enabled && nextReminder ? (
              <div className="mt-4">
                <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {nextReminder.formattedTime}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Próximo aviso: {nextReminder.formattedDate} ({formatCountdown(nextReminder.msUntil)})
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  “{user.notifications.startMessage}”
                </p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-600">
                Las notificaciones automáticas están desactivadas. Actívalas para recibir avisos a tu hora.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
          >
            Configurar notificaciones
          </button>
        </section>
      </div>
    </div>
  );
}
