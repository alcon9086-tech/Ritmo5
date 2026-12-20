import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg md:bottom-6"
    >
      <WifiOff className="h-4 w-4 text-orange-400" aria-hidden="true" />
      <span>Sin conexión — tus rutinas y progreso siguen disponibles.</span>
    </div>
  );
}
