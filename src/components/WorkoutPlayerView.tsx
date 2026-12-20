import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Award,
  FastForward,
} from 'lucide-react';
import { CompletedSession, DailyRoutine, UserProfile } from '../types/fitness';
import { formatLocalDate } from '../utils/progressStats';
import { playCue } from '../utils/sound';
import { ExerciseAnimator } from './ExerciseAnimator';

interface WorkoutPlayerViewProps {
  routine: DailyRoutine;
  user: UserProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onCompleteSession: (session: CompletedSession) => void;
  onExit: () => void;
}

function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function WorkoutPlayerView({
  routine,
  user,
  soundEnabled,
  onToggleSound,
  onCompleteSession,
  onExit,
}: WorkoutPlayerViewProps) {
  const exercises = routine.allExercises;
  const [exIndex, setExIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Completed sets keyed by exercise index -> count
  const [completedSetsByEx, setCompletedSetsByEx] = useState<Record<number, number>>({});

  // Rest countdown state
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [isResting, setIsResting] = useState(false);

  // Active timed-exercise work countdown
  const current = exercises[exIndex];
  const [workRemaining, setWorkRemaining] = useState<number>(
    current?.isTimed ? current.timedSeconds : 0
  );
  const [workRunning, setWorkRunning] = useState(false);

  // Finished celebration screen
  const [finishedSession, setFinishedSession] = useState<CompletedSession | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);

  // Reset per-exercise work timer on exercise switch
  useEffect(() => {
    const ex = exercises[exIndex];
    setWorkRemaining(ex?.isTimed ? ex.timedSeconds : 0);
    setWorkRunning(false);
    setIsResting(false);
    setRestRemaining(0);
  }, [exIndex, exercises]);

  // Global workout elapsed timer
  useEffect(() => {
    if (isPaused || finishedSession) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, finishedSession]);

  // Rest countdown timer
  useEffect(() => {
    if (!isResting || isPaused || finishedSession) return;
    if (restRemaining <= 0) {
      setIsResting(false);
      playCue('done', soundEnabled);
      return;
    }
    const id = window.setTimeout(() => {
      if (restRemaining <= 3 && restRemaining > 0) {
        playCue('tick', soundEnabled);
      }
      setRestRemaining((r) => r - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [isResting, restRemaining, isPaused, finishedSession, soundEnabled]);

  // Timed exercise work timer
  useEffect(() => {
    if (!workRunning || isPaused || isResting || finishedSession) return;
    if (workRemaining <= 0) {
      setWorkRunning(false);
      playCue('done', soundEnabled);
      return;
    }
    const id = window.setTimeout(() => {
      if (workRemaining <= 3 && workRemaining > 0) {
        playCue('tick', soundEnabled);
      }
      setWorkRemaining((r) => r - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [workRunning, workRemaining, isPaused, isResting, finishedSession, soundEnabled]);

  const totalSetsCount = exercises.reduce((sum, e) => sum + e.sets, 0);
  const doneSetsTotal = Object.values(completedSetsByEx).reduce((sum, n) => sum + n, 0);
  const currentDoneSets = completedSetsByEx[exIndex] ?? 0;
  const overallProgress =
    totalSetsCount > 0 ? Math.min(100, Math.round((doneSetsTotal / totalSetsCount) * 100)) : 0;

  const finishWorkout = (finalCompletedMap: Record<number, number>) => {
    const totalDoneSets = Object.values(finalCompletedMap).reduce((sum, n) => sum + n, 0);
    const exercisesDone = Object.values(finalCompletedMap).filter((n) => n > 0).length;
    const durationMinutes = Math.max(1, Math.round(elapsedSec / 60) || routine.estimatedMinutes);
    const ratio = totalSetsCount > 0 ? Math.max(0.25, totalDoneSets / totalSetsCount) : 1;

    const session: CompletedSession = {
      id: `sess-${Date.now()}`,
      date: formatLocalDate(new Date()),
      completedAt: new Date().toISOString(),
      weekday: routine.weekday,
      routineTitle: routine.title,
      durationMinutes,
      exercisesCompleted: Math.max(1, exercisesDone),
      totalExercises: exercises.length,
      setsCompleted: Math.max(1, totalDoneSets),
      estimatedCalories: Math.round(routine.estimatedCalories * ratio),
      location: user.location,
      level: user.level,
    };

    playCue('complete', soundEnabled);
    setFinishedSession(session);
    onCompleteSession(session);
  };

  const handleCompleteSet = () => {
    if (!current) return;
    const nextDone = Math.min(current.sets, currentDoneSets + 1);
    const updatedMap = { ...completedSetsByEx, [exIndex]: nextDone };
    setCompletedSetsByEx(updatedMap);
    setWorkRunning(false);

    if (nextDone < current.sets && current.restSeconds > 0) {
      setRestRemaining(current.restSeconds);
      setIsResting(true);
      playCue('tick', soundEnabled);
      return;
    }

    if (nextDone === current.sets) {
      if (exIndex < exercises.length - 1) {
        if (current.restSeconds > 0) {
          setRestRemaining(current.restSeconds);
          setIsResting(true);
          playCue('done', soundEnabled);
        } else {
          setExIndex((idx) => idx + 1);
        }
      } else {
        finishWorkout(updatedMap);
      }
    }
  };

  if (finishedSession) {
    return (
      <div className="animate-fade-up mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#047857]">
          <Award className="h-9 w-9" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold text-[#047857]">Sesión registrada</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
          ¡Entrenamiento completado!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {user.notifications.completionMessage} Tu progreso ya quedó guardado en el historial.
        </p>

        <div className="mt-7 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 py-4">
          <div className="px-2">
            <p className="text-xs text-slate-500">Duración</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
              {finishedSession.durationMinutes} min
            </p>
          </div>
          <div className="px-2">
            <p className="text-xs text-slate-500">Series</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
              {finishedSession.setsCompleted}
            </p>
          </div>
          <div className="px-2">
            <p className="text-xs text-slate-500">Energía est.</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
              {finishedSession.estimatedCalories} kcal
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="mt-7 flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#0F172A] px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
        >
          Ver mi progreso
        </button>
      </div>
    );
  }

  if (!current) return null;

  const phaseLabel =
    current.phase === 'warmup'
      ? 'Calentamiento'
      : current.phase === 'cooldown'
      ? 'Vuelta a la calma'
      : 'Bloque principal';

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-5">
      {/* Compact player header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#C2410C]">
            {routine.dayName} · {phaseLabel} · Ejercicio {exIndex + 1} de {exercises.length}
          </p>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            {routine.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold tabular-nums text-slate-700">
            {formatClock(elapsedSec)}
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar avisos de sonido' : 'Activar avisos de sonido'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Reanudar entrenamiento' : 'Pausar entrenamiento'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50"
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Progreso de la sesión</span>
          <span className="font-mono font-semibold tabular-nums text-slate-700">
            {overallProgress}% · {doneSetsTotal}/{totalSetsCount} series
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#C2410C] transition-all duration-300"
            style={{ width: `${Math.max(4, overallProgress)}%` }}
          />
        </div>
      </div>

      {/* Rest overlay card */}
      {isResting ? (
        <div className="rounded-3xl bg-[#0F172A] p-8 text-center text-white shadow-sm sm:p-10">
          <p className="text-xs font-medium text-orange-300">Descanso entre series</p>
          <p
            className="mt-3 font-mono text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl"
            aria-live="polite"
          >
            {restRemaining} s
          </p>
          <p className="mt-3 text-sm text-slate-300">
            Respira profundo.{' '}
            {currentDoneSets < current.sets
              ? `Siguiente serie ${currentDoneSets + 1} de ${current.sets}`
              : exIndex < exercises.length - 1
              ? `Siguiente: ${exercises[exIndex + 1].name}`
              : 'Último tramo'}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setRestRemaining((r) => r + 15)}
              className="flex min-h-[48px] items-center justify-center rounded-2xl border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              +15 segundos
            </button>
            <button
              type="button"
              onClick={() => {
                setIsResting(false);
                if (currentDoneSets >= current.sets && exIndex < exercises.length - 1) {
                  setExIndex((idx) => idx + 1);
                }
              }}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412]"
            >
              <FastForward className="h-4 w-4" aria-hidden="true" />
              Saltar descanso
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid items-stretch md:grid-cols-12">
            <div className="flex items-center justify-center bg-[#F1F5F9] p-6 md:col-span-5">
              <ExerciseAnimator animation={current.animation} label={current.name} />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-7">
              <div>
                <h2 className="font-display text-2xl font-bold leading-tight text-slate-900">
                  {current.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{current.muscles}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-800">
                  <span className="font-mono font-semibold tabular-nums">
                    Objetivo: {current.repsLabel}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    Series {currentDoneSets}/{current.sets}
                  </span>
                  {current.restSeconds > 0 && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono tabular-nums text-slate-600">
                        Descanso {current.restSeconds} s
                      </span>
                    </>
                  )}
                </div>

                {/* Timed exercise countdown */}
                {current.isTimed && (
                  <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Temporizador del ejercicio</p>
                      <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                        {workRemaining} s
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWorkRunning((r) => !r)}
                        className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {workRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {workRunning ? 'Pausar' : 'Iniciar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWorkRunning(false);
                          setWorkRemaining(current.timedSeconds);
                        }}
                        aria-label="Reiniciar temporizador"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Visual set pips */}
                <div className="mt-5 flex items-center gap-2" aria-label="Progreso de series">
                  {Array.from({ length: current.sets }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-2.5 flex-1 rounded-full transition-colors ${
                        i < currentDoneSets ? 'bg-[#047857]' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleCompleteSet}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412]"
                >
                  <Check className="h-5 w-5" aria-hidden="true" />
                  {currentDoneSets + 1 < current.sets
                    ? `Completar serie ${currentDoneSets + 1} de ${current.sets}`
                    : exIndex < exercises.length - 1
                    ? 'Completar y siguiente ejercicio'
                    : 'Completar y finalizar entrenamiento'}
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={() => setShowInstructions((v) => !v)}
              aria-expanded={showInstructions}
              className="text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              {showInstructions ? 'Ocultar explicación técnica' : 'Ver explicación técnica'}
            </button>
            {showInstructions && (
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <ol className="list-decimal space-y-1.5 pl-5">
                  {current.instructions.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
                <p className="pt-1 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Consejo: </span>
                  {current.tips}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={exIndex === 0}
            onClick={() => setExIndex((i) => Math.max(0, i - 1))}
            className="flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Anterior
          </button>
          <button
            type="button"
            disabled={exIndex >= exercises.length - 1}
            onClick={() => setExIndex((i) => Math.min(exercises.length - 1, i + 1))}
            className="flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            Siguiente
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => finishWorkout(completedSetsByEx)}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#047857] transition-colors hover:bg-emerald-50"
        >
          Finalizar y guardar
        </button>
      </div>
    </div>
  );
}
