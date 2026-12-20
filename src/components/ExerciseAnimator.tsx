import { ExerciseAnimationKey } from '../types/fitness';

interface ExerciseAnimatorProps {
  animation: ExerciseAnimationKey;
  label: string;
  compact?: boolean;
}

/**
 * Clean, lightweight, compositor-animated biomechanical SVG illustration
 * showing exact posture and movement direction for each exercise.
 */
export function ExerciseAnimator({ animation, label, compact = false }: ExerciseAnimatorProps) {
  const sizeClass = compact ? 'h-24 w-24' : 'h-48 w-full max-w-[300px]';

  const renderFigure = () => {
    switch (animation) {
      case 'squat':
        return (
          <g>
            {/* Floor */}
            <line x1="28" y1="154" x2="172" y2="154" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <g className="anim-squat">
              {/* Head */}
              <circle cx="100" cy="48" r="13" fill="#0F172A" />
              {/* Torso */}
              <line x1="100" y1="62" x2="100" y2="104" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              {/* Arms holding weight forward */}
              <path d="M100 72 L126 84 L118 96" stroke="#C2410C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="122" cy="96" r="6" fill="#C2410C" />
              {/* Legs */}
              <path d="M96 104 L76 126 L84 152" stroke="#0F172A" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M104 104 L124 126 L116 152" stroke="#334155" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
            {/* Guide arrow */}
            <path d="M156 64 L156 104 M150 96 L156 104 L162 96" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7" />
          </g>
        );

      case 'lunge':
        return (
          <g>
            <line x1="24" y1="154" x2="176" y2="154" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <g className="anim-lunge">
              <circle cx="96" cy="44" r="12" fill="#0F172A" />
              <line x1="96" y1="58" x2="96" y2="102" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <path d="M96 68 L118 82" stroke="#C2410C" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M96 102 L128 118 L128 152" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M96 102 L68 128 L52 150" stroke="#475569" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </g>
        );

      case 'plank':
        return (
          <g>
            <line x1="20" y1="138" x2="180" y2="138" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <g className="anim-plank">
              <circle cx="144" cy="86" r="11" fill="#0F172A" />
              <line x1="134" y1="95" x2="54" y2="112" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              {/* Forearm support */}
              <path d="M132 98 L130 132 L152 132" stroke="#C2410C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {/* Legs */}
              <path d="M54 112 L34 134" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            </g>
            {/* Alignment dashed line */}
            <line x1="36" y1="102" x2="146" y2="82" stroke="#C2410C" strokeWidth="2" strokeDasharray="5 5" opacity="0.6" />
          </g>
        );

      case 'pushup':
        return (
          <g>
            <line x1="20" y1="142" x2="180" y2="142" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <g className="anim-squat">
              <circle cx="144" cy="82" r="11" fill="#0F172A" />
              <line x1="134" y1="92" x2="48" y2="122" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <path d="M128 96 L128 138" stroke="#C2410C" strokeWidth="7" strokeLinecap="round" />
              <path d="M48 122 L34 138" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'press':
        return (
          <g>
            <line x1="28" y1="156" x2="172" y2="156" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <circle cx="100" cy="64" r="12" fill="#0F172A" />
            <line x1="100" y1="78" x2="100" y2="120" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <path d="M95 120 L84 154 M105 120 L116 154" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            <g className="anim-press">
              <path d="M72 78 L128 78" stroke="#C2410C" strokeWidth="5" strokeLinecap="round" />
              <rect x="64" y="70" width="12" height="16" rx="3" fill="#C2410C" />
              <rect x="124" y="70" width="12" height="16" rx="3" fill="#C2410C" />
              <path d="M88 86 L74 78 M112 86 L126 78" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'hinge':
        return (
          <g>
            <line x1="28" y1="154" x2="172" y2="154" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <path d="M96 104 L88 152 M100 104 L106 152" stroke="#334155" strokeWidth="8.5" strokeLinecap="round" />
            <g className="anim-hinge">
              <line x1="96" y1="104" x2="96" y2="58" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <circle cx="96" cy="44" r="12" fill="#0F172A" />
              <line x1="96" y1="68" x2="112" y2="98" stroke="#C2410C" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="114" cy="102" r="7" fill="#C2410C" />
            </g>
          </g>
        );

      case 'crunch':
        return (
          <g>
            <line x1="18" y1="142" x2="182" y2="142" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            {/* Bent legs static */}
            <path d="M112 132 L140 98 L162 138" stroke="#334155" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <g className="anim-crunch">
              <line x1="112" y1="132" x2="62" y2="120" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <circle cx="48" cy="112" r="12" fill="#0F172A" />
              <path d="M68 122 L86 104" stroke="#C2410C" strokeWidth="6" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'climber':
        return (
          <g>
            <line x1="20" y1="142" x2="180" y2="142" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <circle cx="144" cy="74" r="11" fill="#0F172A" />
            <line x1="132" y1="84" x2="68" y2="108" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <path d="M130 86 L132 138" stroke="#C2410C" strokeWidth="7" strokeLinecap="round" />
            <g className="anim-climber-l">
              <path d="M78 106 L108 118 L108 138" stroke="#0F172A" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
            <g className="anim-climber-r">
              <path d="M72 108 L54 128 L38 138" stroke="#475569" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </g>
        );

      case 'jack':
        return (
          <g>
            <line x1="28" y1="156" x2="172" y2="156" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <g className="anim-bob">
              <circle cx="100" cy="48" r="12" fill="#0F172A" />
              <line x1="100" y1="62" x2="100" y2="108" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <g className="anim-jack-l">
                <line x1="92" y1="68" x2="72" y2="104" stroke="#C2410C" strokeWidth="6.5" strokeLinecap="round" />
              </g>
              <g className="anim-jack-r">
                <line x1="108" y1="68" x2="128" y2="104" stroke="#C2410C" strokeWidth="6.5" strokeLinecap="round" />
              </g>
              <path d="M96 108 L80 152 M104 108 L120 152" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'bridge':
        return (
          <g>
            <line x1="18" y1="142" x2="182" y2="142" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <circle cx="44" cy="126" r="11" fill="#0F172A" />
            <path d="M138 98 L154 138" stroke="#334155" strokeWidth="8.5" strokeLinecap="round" />
            <g className="anim-plank">
              <path d="M56 132 L138 98" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <circle cx="102" cy="112" r="5" fill="#C2410C" />
            </g>
          </g>
        );

      case 'row':
        return (
          <g>
            <line x1="28" y1="156" x2="172" y2="156" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <path d="M96 106 L86 154 M102 106 L112 154" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            <line x1="98" y1="104" x2="126" y2="66" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <circle cx="136" cy="54" r="11" fill="#0F172A" />
            <g className="anim-press">
              <path d="M120 76 L108 106" stroke="#C2410C" strokeWidth="7" strokeLinecap="round" />
              <rect x="99" y="102" width="18" height="10" rx="4" fill="#C2410C" />
            </g>
          </g>
        );

      case 'curl':
        return (
          <g>
            <line x1="28" y1="156" x2="172" y2="156" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <circle cx="100" cy="48" r="12" fill="#0F172A" />
            <line x1="100" y1="62" x2="100" y2="108" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <path d="M95 108 L88 152 M105 108 L112 152" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            <g className="anim-press">
              <path d="M104 72 L126 96" stroke="#C2410C" strokeWidth="7" strokeLinecap="round" />
              <circle cx="128" cy="96" r="6" fill="#C2410C" />
            </g>
          </g>
        );

      case 'calf':
        return (
          <g>
            <line x1="28" y1="154" x2="172" y2="154" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <g className="anim-press">
              <circle cx="100" cy="54" r="12" fill="#0F172A" />
              <line x1="100" y1="68" x2="100" y2="112" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <path d="M95 112 L90 152 M105 112 L110 152" stroke="#C2410C" strokeWidth="8" strokeLinecap="round" />
            </g>
          </g>
        );

      case 'stretch':
      default:
        return (
          <g>
            <line x1="28" y1="154" x2="172" y2="154" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            <path d="M96 115 L84 152 M104 115 L116 152" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
            <g className="anim-stretch">
              <line x1="100" y1="115" x2="100" y2="66" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
              <circle cx="100" cy="50" r="12" fill="#0F172A" />
              <path d="M94 74 L74 44 M106 74 L126 44" stroke="#C2410C" strokeWidth="6.5" strokeLinecap="round" />
            </g>
          </g>
        );
    }
  };

  return (
    <div
      className={`flex items-center justify-center rounded-2xl bg-[#F1F5F9] ${
        compact ? 'p-2' : 'p-4'
      }`}
      aria-label={`Animación guía de ${label}`}
      role="img"
    >
      <svg viewBox="0 0 200 170" className={sizeClass} fill="none">
        {renderFigure()}
      </svg>
    </div>
  );
}
