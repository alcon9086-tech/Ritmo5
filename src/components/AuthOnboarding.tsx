import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Dumbbell,
  Home,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { HERO_STUDIO_IMAGE } from '../data/exercises';
import {
  FitnessGoal,
  FitnessLevel,
  TrainingLocation,
  UserProfile,
  WeekdayIndex,
} from '../types/fitness';
import { generateSalt, hashPassword, isValidEmail } from '../utils/auth';
import { requestBrowserNotificationPermission } from '../utils/notifications';
import { DEFAULT_NOTIFICATIONS } from '../utils/storage';
import { RoutineImage } from './RoutineImage';

interface AuthOnboardingProps {
  existingUsers: UserProfile[];
  onComplete: (profile: UserProfile, isNewDemo?: boolean) => void;
  onUseDemo: () => void;
}

const GOALS: { id: FitnessGoal; title: string; subtitle: string }[] = [
  { id: 'fitness', title: 'Mejorar condición física', subtitle: 'Equilibrio entre fuerza y energía diaria' },
  { id: 'strength', title: 'Ganar fuerza', subtitle: 'Más descanso y enfoque en control muscular' },
  { id: 'endurance', title: 'Desarrollar resistencia', subtitle: 'Mayor cadencia y capacidad cardiovascular' },
  { id: 'active', title: 'Mantenerse activo', subtitle: 'Constancia ligera para sentirte bien cada día' },
];

const LEVELS: { id: FitnessLevel; title: string; subtitle: string }[] = [
  { id: 'beginner', title: 'Principiante', subtitle: 'Volumen moderado y técnica guiada' },
  { id: 'intermediate', title: 'Intermedio', subtitle: 'Progresión equilibrada semanal' },
  { id: 'advanced', title: 'Avanzado', subtitle: 'Mayor exigencia, series y densidad' },
];

const WEEKDAYS: { id: WeekdayIndex; label: string }[] = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
];

const DURATIONS: (20 | 30 | 45 | 60)[] = [20, 30, 45, 60];

export function AuthOnboarding({
  existingUsers,
  onComplete,
  onUseDemo,
}: AuthOnboardingProps) {
  const [stage, setStage] = useState<'auth' | 'wizard'>('auth');
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState(false);

  // Auth fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Wizard fields
  const [goal, setGoal] = useState<FitnessGoal>('fitness');
  const [level, setLevel] = useState<FitnessLevel>('intermediate');
  const [selectedDays, setSelectedDays] = useState<WeekdayIndex[]>([1, 2, 3, 4, 5]);
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [notifyTime, setNotifyTime] = useState('07:30');
  const [sessionDuration, setSessionDuration] = useState<20 | 30 | 45 | 60>(30);
  const [location, setLocation] = useState<TrainingLocation>('home');
  const [permMessage, setPermMessage] = useState('');

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!isValidEmail(trimmedEmail)) {
      setError('Introduce un correo electrónico válido.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setBusy(true);
    try {
      if (authMode === 'login') {
        const user = existingUsers.find((u) => u.email.toLowerCase() === trimmedEmail);
        if (!user || !user.passwordHash || !user.passwordSalt) {
          setError('No encontramos una cuenta con ese correo. Puedes crear una nueva.');
          return;
        }
        const computed = await hashPassword(password, user.passwordSalt);
        if (computed !== user.passwordHash) {
          setError('La contraseña no coincide. Inténtalo de nuevo.');
          return;
        }
        onComplete(user);
        return;
      }

      if (name.trim().length < 2) {
        setError('Escribe tu nombre para personalizar tus rutinas.');
        return;
      }
      const alreadyExists = existingUsers.some((u) => u.email.toLowerCase() === trimmedEmail);
      if (alreadyExists) {
        setError('Ese correo ya está registrado. Cambia a Iniciar sesión.');
        return;
      }
      setStage('wizard');
    } finally {
      setBusy(false);
    }
  };

  const toggleDay = (day: WeekdayIndex) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length === 1) return prev; // Keep at least 1 training day
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort((a, b) => a - b) as WeekdayIndex[];
    });
  };

  const handleAskNotificationPermission = async () => {
    const result = await requestBrowserNotificationPermission();
    if (result === 'granted') {
      setPermMessage('Permiso concedido. Recibirás tus avisos en la hora configurada.');
    } else if (result === 'unsupported') {
      setPermMessage('Este navegador no admite notificaciones del sistema; verás avisos dentro de la app.');
    } else {
      setPermMessage('Permiso no concedido todavía. Puedes activarlo después en Perfil.');
    }
  };

  const handleFinishWizard = async () => {
    setBusy(true);
    try {
      const salt = generateSalt();
      const hash = await hashPassword(password, salt);
      const profile: UserProfile = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash: hash,
        passwordSalt: salt,
        goal,
        level,
        selectedDays,
        sessionDuration,
        location,
        onboardingCompleted: true,
        notifications: {
          ...DEFAULT_NOTIFICATIONS,
          enabled: notifyEnabled,
          time: notifyTime,
        },
        createdAt: new Date().toISOString(),
      };
      onComplete(profile);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      <div className="grid min-h-screen w-full items-stretch lg:grid-cols-12">
        {/* Visual athletic panel on desktop */}
        <div className="relative hidden overflow-hidden lg:col-span-6 lg:flex lg:flex-col">
          <RoutineImage
            src={HERO_STUDIO_IMAGE}
            alt="Estudio de entrenamiento Ritmo5"
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/10" />
          <div className="absolute inset-x-0 top-0 p-10">
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              Ritmo5
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-10 text-white">
            <h1 className="max-w-md font-display text-4xl font-bold leading-tight text-balance">
              Tu disciplina de lunes a viernes, sin improvisar.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-200">
              Rutinas adaptadas a tu nivel, recordatorios a tu hora exacta y seguimiento claro de
              cada entrenamiento completado.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-300">
              <span>5 días estructurados</span>
              <span aria-hidden="true">·</span>
              <span>Casa o gimnasio</span>
              <span aria-hidden="true">·</span>
              <span>Modo sin conexión</span>
            </div>
          </div>
        </div>

        {/* Form / Wizard panel */}
        <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:col-span-6 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Ritmo5
              </span>
              <span className="text-xs font-medium text-slate-500">Lun – Vie</span>
            </div>

            {stage === 'auth' ? (
              <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {authMode === 'register' ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {authMode === 'register'
                    ? 'Configura tu plan semanal en menos de un minuto.'
                    : 'Retoma tus rutinas y tu racha desde donde la dejaste.'}
                </p>

                <div
                  className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
                  role="tablist"
                  aria-label="Modo de acceso"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'register'}
                    onClick={() => {
                      setAuthMode('register');
                      setError('');
                    }}
                    className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
                      authMode === 'register'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Registrarse
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'login'}
                    onClick={() => {
                      setAuthMode('login');
                      setError('');
                    }}
                    className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
                      authMode === 'login'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Iniciar sesión
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                  {authMode === 'register' && (
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700">
                        Nombre
                      </label>
                      <div className="relative mt-1.5">
                        <User
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Tu nombre"
                          className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-[#C2410C]"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                      Correo electrónico
                    </label>
                    <div className="relative mt-1.5">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nombre@ejemplo.com"
                        className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-[#C2410C]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                      Contraseña
                    </label>
                    <div className="relative mt-1.5">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-[#C2410C]"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412] disabled:opacity-60"
                  >
                    {authMode === 'register' ? 'Continuar y personalizar' : 'Entrar a Ritmo5'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={onUseDemo}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    Explorar con cuenta de ejemplo
                  </button>
                  <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
                    Tus datos y contraseña cifrada se guardan localmente en este dispositivo.
                  </p>
                </div>
              </div>
            ) : (
              <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Configuración inicial</span>
                  <span className="font-mono tabular-nums">Paso {step} de 3</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#C2410C] transition-all duration-300"
                    style={{ width: `${(step / 3) * 100}%` }}
                  />
                </div>

                {step === 1 && (
                  <div className="mt-6 space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900">
                        ¿Cuál es tu objetivo principal?
                      </h2>
                      <div className="mt-3 space-y-2">
                        {GOALS.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setGoal(g.id)}
                            className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
                              goal === g.id
                                ? 'border-[#C2410C] bg-orange-50/70'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{g.title}</p>
                              <p className="mt-0.5 text-xs text-slate-600">{g.subtitle}</p>
                            </div>
                            {goal === g.id && <Check className="h-5 w-5 text-[#C2410C]" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-900">Tu nivel actual</p>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {LEVELS.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setLevel(l.id)}
                            className={`min-h-[44px] rounded-xl border px-2 text-xs font-semibold transition-colors ${
                              level === l.id
                                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {l.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="mt-6 space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900">
                        ¿Qué días vas a entrenar?
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Elige entre lunes y viernes (al menos un día).
                      </p>
                      <div className="mt-4 grid grid-cols-5 gap-2">
                        {WEEKDAYS.map((d) => {
                          const active = selectedDays.includes(d.id);
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => toggleDay(d.id)}
                              aria-pressed={active}
                              className={`flex min-h-[56px] flex-col items-center justify-center rounded-2xl border text-sm font-semibold transition-colors ${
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
                      <p className="text-sm font-semibold text-slate-900">Duración por sesión</p>
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {DURATIONS.map((min) => (
                          <button
                            key={min}
                            type="button"
                            onClick={() => setSessionDuration(min)}
                            className={`min-h-[44px] rounded-xl border font-mono text-xs font-semibold tabular-nums transition-colors ${
                              sessionDuration === min
                                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {min} min
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-900">Dónde prefieres entrenar</p>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setLocation('home')}
                          className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border text-sm font-semibold transition-colors ${
                            location === 'home'
                              ? 'border-[#C2410C] bg-orange-50/70 text-[#9A3412]'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Home className="h-5 w-5" aria-hidden="true" />
                          En casa
                        </button>
                        <button
                          type="button"
                          onClick={() => setLocation('gym')}
                          className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border text-sm font-semibold transition-colors ${
                            location === 'gym'
                              ? 'border-[#C2410C] bg-orange-50/70 text-[#9A3412]'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Dumbbell className="h-5 w-5" aria-hidden="true" />
                          Gimnasio
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="mt-6 space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900">
                        Recordatorio automático diario
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Te avisaremos en tu hora local exacta solo los días seleccionados.
                      </p>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Activar recordatorios</p>
                        <p className="text-xs text-slate-500">
                          {selectedDays.map((d) => WEEKDAYS.find((w) => w.id === d)?.label).join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={notifyEnabled}
                        aria-label="Activar recordatorios automáticos"
                        onClick={() => setNotifyEnabled((v) => !v)}
                        className={`relative h-7 w-12 rounded-full transition-colors ${
                          notifyEnabled ? 'bg-[#C2410C]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                            notifyEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div>
                      <label htmlFor="wizard-time" className="block text-sm font-semibold text-slate-900">
                        Hora de entrenamiento (local)
                      </label>
                      <input
                        id="wizard-time"
                        type="time"
                        value={notifyTime}
                        onChange={(e) => setNotifyTime(e.target.value)}
                        className="mt-2 min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 font-mono text-lg font-semibold tabular-nums text-slate-900 outline-none focus:border-[#C2410C]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAskNotificationPermission}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
                    >
                      <Bell className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                      Permitir notificaciones en este dispositivo
                    </button>
                    {permMessage && (
                      <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                        {permMessage}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-7 flex gap-3">
                  <button
                    type="button"
                    onClick={() => (step === 1 ? setStage('auth') : setStep((s) => s - 1))}
                    className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Atrás
                  </button>
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      Siguiente
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleFinishWizard}
                      className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#C2410C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#9A3412] disabled:opacity-60"
                    >
                      Crear mi plan semanal
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
