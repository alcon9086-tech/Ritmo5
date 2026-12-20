import { useState } from 'react';
import { Award, CheckCircle2, Flame, Trash2 } from 'lucide-react';
import { CompletedSession, UserProfile } from '../types/fitness';
import {
  calculateWeekdayStreak,
  computeAchievements,
  getMonthlySummary,
  getWeeklySummary,
} from '../utils/progressStats';
import { LOCATION_LABELS } from '../utils/workoutEngine';

interface ProgressViewProps {
  user: UserProfile;
  sessions: CompletedSession[];
  onDeleteSession: (sessionId: string) => void;
}

export function ProgressView({ user, sessions, onDeleteSession }: ProgressViewProps) {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const now = new Date();
  const streak = calculateWeekdayStreak(sessions, user.selectedDays, now);
  const week = getWeeklySummary(sessions, user.selectedDays, now);
  const month = getMonthlySummary(sessions, user.selectedDays, now);
  const achievements = computeAchievements(sessions, user.selectedDays, now);

  const sortedSessions = [...sessions].sort((a, b) =>
    b.completedAt.localeCompare(a.completedAt)
  );

  const chartBars =
    range === 'week'
      ? week.dayStatuses.map((d) => ({
          label: d.label,
          value: d.minutes,
          active: d.completed,
          detail: d.completed ? `${d.minutes} min` : d.scheduled ? 'Pendiente' : 'Descanso',
        }))
      : month.weeklyBuckets.map((b) => ({
          label: b.label,
          value: b.minutes,
          active: b.completed > 0,
          detail: `${b.completed} ses. · ${b.minutes} min`,
        }));

  const maxBarValue = Math.max(30, ...chartBars.map((b) => b.value));

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Tu progreso
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {range === 'week' ? 'Resumen de la semana actual' : month.monthLabel}
          </p>
        </div>

        <div
          className="inline-grid grid-cols-2 gap-1 self-start rounded-xl bg-slate-200/70 p-1 sm:self-auto"
          role="tablist"
          aria-label="Periodo de estadísticas"
        >
          <button
            type="button"
            role="tab"
            aria-selected={range === 'week'}
            onClick={() => setRange('week')}
            className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors ${
              range === 'week'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semanal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={range === 'month'}
            onClick={() => setRange('month')}
            className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors ${
              range === 'month'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mensual
          </button>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Flame className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
            Racha consecutiva
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {streak} {streak === 1 ? 'día' : 'días'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Cumplimiento</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {range === 'week' ? `${week.completionRate}%` : `${month.completionRate}%`}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {range === 'week'
              ? `${week.completedCount} de ${week.targetCount} días`
              : `${month.completedSessions} de ${month.targetSessions} ses.`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Tiempo activo</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {range === 'week' ? `${week.totalMinutes} min` : `${month.totalMinutes} min`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Energía estimada</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {range === 'week' ? `${week.totalCalories} kcal` : `${month.totalCalories} kcal`}
          </p>
        </div>
      </div>

      {/* Activity bar chart + Achievements */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-label="Gráfica de actividad"
          className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-7"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {range === 'week' ? 'Minutos por día (Lun – Vie)' : 'Minutos por semana del mes'}
            </h2>
            <span className="text-xs text-slate-500">Datos reales registrados</span>
          </div>

          <div className="mt-8 flex h-52 items-end justify-between gap-3 sm:gap-5">
            {chartBars.map((bar) => {
              const heightPct = bar.value > 0 ? Math.max(12, Math.round((bar.value / maxBarValue) * 100)) : 4;
              return (
                <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {bar.value > 0 ? `${bar.value}m` : '—'}
                  </span>
                  <div className="flex w-full max-w-[60px] flex-1 items-end">
                    <div
                      title={`${bar.label}: ${bar.detail}`}
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        bar.active ? 'bg-[#C2410C]' : 'bg-slate-200'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-700">{bar.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Objetivos y logros"
          className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">Logros alcanzados</h2>
          <div className="mt-4 space-y-3">
            {achievements.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 ${
                  item.unlocked
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-slate-100 bg-slate-50/70'
                }`}
              >
                <div className="flex items-start gap-3">
                  {item.unlocked ? (
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" aria-hidden="true" />
                  )}
                  <div>
                    <p className={`text-sm font-semibold ${item.unlocked ? 'text-slate-900' : 'text-slate-600'}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.description}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-600">
                  {item.progressText}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* History list */}
      <section aria-label="Historial de entrenamientos" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Historial de sesiones
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {sortedSessions.length} total
          </span>
        </div>

        {sortedSessions.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              Aún no tienes sesiones registradas
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Completa tu primer entrenamiento para empezar a ver tu racha y tus estadísticas aquí.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white">
            {sortedSessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="font-display text-base font-semibold text-slate-900">
                    {session.routineTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {session.date} · {session.durationMinutes} min · {session.setsCompleted} series ·{' '}
                    {session.estimatedCalories} kcal · {LOCATION_LABELS[session.location]}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {confirmDeleteId === session.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSession(session.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[36px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        Eliminar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(session.id)}
                      aria-label={`Eliminar sesión del ${session.date}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
