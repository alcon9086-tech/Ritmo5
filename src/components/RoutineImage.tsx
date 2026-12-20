import { useState } from 'react';
import { Dumbbell } from 'lucide-react';

interface RoutineImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function RoutineImage({ src, alt, className = '' }: RoutineImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-orange-950 text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2 opacity-85">
          <Dumbbell className="h-9 w-9 text-orange-400" strokeWidth={1.6} />
          <span className="text-xs font-medium tracking-wide text-slate-200">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
