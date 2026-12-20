import { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AdaptedExercise,
  CompletedSession,
  DailyRoutine,
  UserProfile,
  WeekdayIndex,
} from '../types/fitness';
import { formatLocalDate, getWeekStartMonday } from '../utils/progressStats';
import { LEVEL_LABELS, LOCATION_LABELS } from '../utils/workoutEngine';
import { ExerciseAnimator } from './ExerciseAnimator';
import { ExerciseDetailModal } from './ExerciseDetailModal';
import { RoutineImage } from './RoutineImage';

interface RoutinesViewProps {
  user: UserProfile;
  weeklyPlan: DailyRoutine[];
  selectedDay: WeekdayIndex;
  sessions: CompletedSession[];
  onSelectDay: (day: WeekdayIndex) => void;
  onStartWorkout: (day: WeekdayIndex) => void;
  onOpenProfile: () => void;
}

export function RoutinesView({
  user,
  weeklyPlan,
  selectedDay,
  sessions,
  onSelectDay,
  onStartWorkout,
  onOpenProfile,
}: RoutinesViewProps) {
  const [inspectExercise, setInspectExercise] = useState<AdaptedExercise | null>(null);

  const activeRoutine =
    weeklyPlan.find((r) => r.weekday === selectedDay) ?? weeklyPlan[0];

  const monday = getWeekStartMonday(new Date());
  const isWeekdayCompletedThisWeek = (weekday: WeekdayIndex) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + (weekday - 1));
    const key = formatLocalDate(dt);
    return sessions.some((s) => s.date === key);
  };

  const renderPhaseSection = (
    title: string,
    subtitle: string,
    exercises: AdaptedExercise[]
  ) => (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
        <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
        <span className="text-xs text-slate-500">{subtitle}</span>
      </div>
      <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white">
        {exercises.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setInspectExercise(ex)}
            className="flex min-h-[84px] w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-slate-50 sm:px-5"
          >
            <div className="hidden shrink-0 sm:block">
              <ExerciseAnimator animation={ex.animation} label={ex.name} compact />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-semibold text-slate-900">{ex.name}</p>
              <p className="mt-0.5 text-xs text-slate-500">{ex.muscles}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-700">
                <span className="font-mono font-semibold tabular-nums">
                  {ex.sets} × {ex.repsLabel}
                </span>
                {ex.restSeconds > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono tabular-nums">Descanso {ex.restSeconds} s</span>
                  </>
                )}
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Rutinas semanales
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Adaptadas a {LEVEL_LABELS[user.level]} · {LOCATION_LABELS[user.location]} ·{' '}
            {user.sessionDuration} min objetivo
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenProfile}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:self-auto"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Ajustar nivel o lugar
        </button>
      </div>

      {/* Monday - Friday selector */}
      <div
        className="grid grid-cols-5 gap-2 rounded-2xl bg-slate-200/70 p-1.5"
        role="tablist"
        aria-label="Seleccionar día de la semana"
      >
        {weeklyPlan.map((day) => {
          const isActive = day.weekday === selectedDay;
          const isScheduled = user.selectedDays.includes(day.weekday);
          const done = isWeekdayCompletedThisWeek(day.weekday);
          return (
            <button
              key={day.weekday}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectDay(day.weekday)}
              className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              <span className="flex items-center gap-1">
                {day.shortDay}
                {done && (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-400' : 'text-[#047857]'}`}
                    aria-label="Completado"
                  />
                )}
              </span>
              <span
                className={`text-[10px] font-medium ${
                  isActive
                    ? 'text-slate-300'
                    : isScheduled
                    ? 'text-slate-500'
                    : 'text-slate-400'
                }`}
              >
                {isScheduled ? 'Activo' : 'Desc.'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Day Overview Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="grid items-stretch md:grid-cols-12">
          <div className="h-48 md:col-span-5 md:h-full md:min-h-[220px]">
            <RoutineImage
              src={activeRoutine.image}
              alt={activeRoutine.title}
              className="h-full w-full"
            />
          </div>
          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <p className="text-xs font-semibold text-[#C2410C]">
                {activeRoutine.dayName} · {activeRoutine.focus}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {activeRoutine.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {activeRoutine.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-700">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {activeRoutine.estimatedMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Flame className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                  ~{activeRoutine.estimatedCalories} kcal
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  {activeRoutine.allExercises.length} ejercicios
                </span>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => onStartWorkout(activeRoutine.weekday)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412] sm:w-auto"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Iniciar rutina de {activeRoutine.dayName.toLowerCase()}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise Breakdown */}
      <div className="space-y-6">
        {renderPhaseSection(
          '01. Calentamiento',
          'Prepara articulaciones y pulsaciones',
          activeRoutine.warmup
        )}
        {renderPhaseSection(
          '02. Bloque principal',
          `${activeRoutine.main.length} ejercicios adaptados`,
          activeRoutine.main
        )}
        {renderPhaseSection(
          '03. Vuelta a la calma',
          'Recuperación y respiración',
          activeRoutine.cooldown
        )}
      </div>

      <ExerciseDetailModal
        exercise={inspectExercise}
        onClose={() => setInspectExercise(null)}
        onStartRoutine={() => onStartWorkout(activeRoutine.weekday)}
      />
    </div>
  );
}
