import { CheckCircle2, Clock, Repeat, X } from 'lucide-react';
import { AdaptedExercise } from '../types/fitness';
import { ExerciseAnimator } from './ExerciseAnimator';

interface ExerciseDetailModalProps {
  exercise: AdaptedExercise | null;
  onClose: () => void;
  onStartRoutine?: () => void;
}

const PHASE_NAMES = {
  warmup: 'Calentamiento',
  main: 'Bloque principal',
  cooldown: 'Vuelta a la calma',
};

export function ExerciseDetailModal({
  exercise,
  onClose,
  onStartRoutine,
}: ExerciseDetailModalProps) {
  if (!exercise) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#C2410C]">
              {PHASE_NAMES[exercise.phase]} · {exercise.equipmentLabel}
            </p>
            <h3
              id="exercise-modal-title"
              className="mt-1 font-display text-2xl font-bold leading-tight text-slate-900"
            >
              {exercise.name}
            </h3>
            <p className="mt-1 text-sm text-slate-500">{exercise.muscles}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del ejercicio"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <ExerciseAnimator animation={exercise.animation} label={exercise.name} />
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 py-3 text-center">
          <div className="px-2">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
              <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Series</span>
            </div>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {exercise.sets} × {exercise.repsLabel}
            </p>
          </div>
          <div className="px-2">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Descanso</span>
            </div>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {exercise.restSeconds > 0 ? `${exercise.restSeconds} s` : '—'}
            </p>
          </div>
          <div className="px-2">
            <p className="text-xs text-slate-500">Energía est.</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {exercise.estimatedCalories} kcal
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="font-display text-base font-semibold text-slate-900">
            Cómo ejecutarlo paso a paso
          </h4>
          <ol className="mt-3 space-y-2.5">
            {exercise.instructions.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-semibold text-slate-700">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
          <p>
            <span className="font-semibold text-slate-900">Consejo de técnica: </span>
            {exercise.tips}
          </p>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
          >
            Cerrar
          </button>
          {onStartRoutine && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartRoutine();
              }}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-2xl bg-[#C2410C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412]"
            >
              Entrenar ahora
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
