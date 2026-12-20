import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Home,
  Play,
  User,
} from 'lucide-react';
import { AuthOnboarding } from './components/AuthOnboarding';
import { HomeView } from './components/HomeView';
import { OfflineBanner } from './components/OfflineBanner';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { RoutinesView } from './components/RoutinesView';
import { WorkoutPlayerView } from './components/WorkoutPlayerView';
import { AppTab, CompletedSession, UserProfile, WeekdayIndex } from './types/fitness';
import { shouldTriggerNow, triggerLocalNotification } from './utils/notifications';
import { formatLocalDate } from './utils/progressStats';
import {
  createDemoProfile,
  createDemoSessions,
  getActiveUserId,
  loadUsers,
  loadUserSessions,
  saveUserSessions,
  setActiveUserId,
  upsertUser,
} from './utils/storage';
import { buildWeeklyPlan, getSuggestedWeekday } from './utils/workoutEngine';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'routines', label: 'Rutinas', icon: CalendarDays },
  { id: 'workout', label: 'Entrenar', icon: Play },
  { id: 'progress', label: 'Progreso', icon: BarChart3 },
  { id: 'profile', label: 'Perfil', icon: User },
];

export default function App() {
  const [users, setUsers] = useState<UserProfile[]>(() => loadUsers());
  const [activeUser, setActiveUser] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<CompletedSession[]>([]);
  const [tab, setTab] = useState<AppTab>('home');
  const [selectedDay, setSelectedDay] = useState<WeekdayIndex>(1);
  const [workoutDay, setWorkoutDay] = useState<WeekdayIndex>(1);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3800);
  };

  // Boot: restore active user OR support ?autostart=1 demo entry
  useEffect(() => {
    const storedUsers = loadUsers();
    const activeId = getActiveUserId();
    const found = activeId ? storedUsers.find((u) => u.id === activeId) : undefined;

    if (found) {
      setActiveUser(found);
      setSessions(loadUserSessions(found.id));
      const suggested = getSuggestedWeekday(found.selectedDays);
      setSelectedDay(suggested);
      setWorkoutDay(suggested);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const demo = createDemoProfile();
      const updatedUsers = upsertUser(demo);
      setUsers(updatedUsers);
      setActiveUserId(demo.id);
      const demoSessions = createDemoSessions();
      saveUserSessions(demo.id, demoSessions);
      setActiveUser(demo);
      setSessions(demoSessions);
      const suggested = getSuggestedWeekday(demo.selectedDays);
      setSelectedDay(suggested);
      setWorkoutDay(suggested);
    }
  }, []);

  // Periodic local reminder check (fires at exact user local HH:MM on selected weekdays)
  useEffect(() => {
    if (!activeUser || !activeUser.notifications.enabled) return;

    const check = async () => {
      const now = new Date();
      if (shouldTriggerNow(activeUser.notifications, activeUser.selectedDays, now)) {
        const todayKey = formatLocalDate(now);
        const updatedUser: UserProfile = {
          ...activeUser,
          notifications: {
            ...activeUser.notifications,
            lastSentDate: todayKey,
          },
        };
        handleUpdateUser(updatedUser);
        const mode = await triggerLocalNotification(
          'Ritmo5 · ¡Es hora de entrenar!',
          activeUser.notifications.startMessage,
          `ritmo5-daily-${todayKey}`
        );
        if (mode === 'fallback') {
          showToast(activeUser.notifications.startMessage);
        }
      }
    };

    const intervalId = window.setInterval(check, 20000);
    return () => window.clearInterval(intervalId);
  });

  const weeklyPlan = useMemo(() => {
    if (!activeUser) return [];
    return buildWeeklyPlan({
      goal: activeUser.goal,
      level: activeUser.level,
      location: activeUser.location,
      sessionDuration: activeUser.sessionDuration,
    });
  }, [activeUser]);

  const suggestedDay = activeUser ? getSuggestedWeekday(activeUser.selectedDays) : 1;
  const todayRoutine =
    weeklyPlan.find((r) => r.weekday === suggestedDay) ?? weeklyPlan[0];
  const workoutRoutine =
    weeklyPlan.find((r) => r.weekday === workoutDay) ?? todayRoutine;

  const handleAuthComplete = (profile: UserProfile) => {
    const nextUsers = upsertUser(profile);
    setUsers(nextUsers);
    setActiveUserId(profile.id);
    setActiveUser(profile);
    setSessions(loadUserSessions(profile.id));
    const suggested = getSuggestedWeekday(profile.selectedDays);
    setSelectedDay(suggested);
    setWorkoutDay(suggested);
    setTab('home');
    showToast(`Bienvenido, ${profile.name}. Tu plan semanal está listo.`);
  };

  const handleUseDemo = () => {
    const demo = createDemoProfile();
    const existing = loadUsers().find((u) => u.id === demo.id);
    const chosen = existing ?? demo;
    const nextUsers = upsertUser(chosen);
    setUsers(nextUsers);
    setActiveUserId(chosen.id);
    let demoSessions = loadUserSessions(chosen.id);
    if (demoSessions.length === 0) {
      demoSessions = createDemoSessions();
      saveUserSessions(chosen.id, demoSessions);
    }
    setActiveUser(chosen);
    setSessions(demoSessions);
    const suggested = getSuggestedWeekday(chosen.selectedDays);
    setSelectedDay(suggested);
    setWorkoutDay(suggested);
    setTab('home');
  };

  const handleUpdateUser = (updated: UserProfile) => {
    const nextUsers = upsertUser(updated);
    setUsers(nextUsers);
    setActiveUser(updated);
  };

  const handleStartWorkout = (weekday: WeekdayIndex) => {
    setWorkoutDay(weekday);
    setTab('workout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteSession = (session: CompletedSession) => {
    if (!activeUser) return;
    const next = [session, ...sessions];
    setSessions(next);
    saveUserSessions(activeUser.id, next);
    triggerLocalNotification(
      'Ritmo5 · ¡Entrenamiento completado!',
      activeUser.notifications.completionMessage,
      `ritmo5-done-${session.id}`
    ).catch(() => {});
  };

  const handleDeleteSession = (sessionId: string) => {
    if (!activeUser) return;
    const next = sessions.filter((s) => s.id !== sessionId);
    setSessions(next);
    saveUserSessions(activeUser.id, next);
    showToast('Sesión eliminada del historial.');
  };

  const handleLogout = () => {
    setActiveUserId(null);
    setActiveUser(null);
    setSessions([]);
    setTab('home');
  };

  if (!activeUser) {
    return (
      <>
        <AuthOnboarding
          existingUsers={users}
          onComplete={handleAuthComplete}
          onUseDemo={handleUseDemo}
        />
        <OfflineBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A]">
      {/* Desktop Top Bar Contract: 3 zones — Wordmark | 5 Nav links | 1 Primary CTA */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Ritmo5
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                    active ? 'text-[#C2410C]' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#C2410C]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleStartWorkout(suggestedDay)}
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-[#C2410C] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#9A3412]"
            >
              Entrenar hoy
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-14 md:pt-8">
        {tab === 'home' && todayRoutine && (
          <HomeView
            user={activeUser}
            todayRoutine={todayRoutine}
            weeklyPlan={weeklyPlan}
            sessions={sessions}
            onStartWorkout={handleStartWorkout}
            onSelectRoutineDay={(d) => {
              setSelectedDay(d);
              setTab('routines');
            }}
            onOpenNotifications={() => setTab('profile')}
          />
        )}

        {tab === 'routines' && (
          <RoutinesView
            user={activeUser}
            weeklyPlan={weeklyPlan}
            selectedDay={selectedDay}
            sessions={sessions}
            onSelectDay={setSelectedDay}
            onStartWorkout={handleStartWorkout}
            onOpenProfile={() => setTab('profile')}
          />
        )}

        {tab === 'workout' && workoutRoutine && (
          <WorkoutPlayerView
            routine={workoutRoutine}
            user={activeUser}
            soundEnabled={activeUser.notifications.soundEnabled}
            onToggleSound={() =>
              handleUpdateUser({
                ...activeUser,
                notifications: {
                  ...activeUser.notifications,
                  soundEnabled: !activeUser.notifications.soundEnabled,
                },
              })
            }
            onCompleteSession={handleCompleteSession}
            onExit={() => setTab('progress')}
          />
        )}

        {tab === 'progress' && (
          <ProgressView
            user={activeUser}
            sessions={sessions}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {tab === 'profile' && (
          <ProfileView
            user={activeUser}
            sessions={sessions}
            onUpdateUser={handleUpdateUser}
            onNotifyToast={showToast}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (64px; combined with 52px header = 116px <= 15% of 844px) */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#C2410C]' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl bg-[#0F172A] px-4 py-3 text-center text-sm font-medium text-white shadow-xl md:bottom-6"
        >
          {toast}
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
