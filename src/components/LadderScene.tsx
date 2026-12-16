import type { StepDef } from '../lib/ladder';
import { CowHeadShapes } from './Cow';

const RUNG_GAP = 44;
const BOTTOM = 280;
const COW_SCALE = 0.8;

/** Y position of a rung (step index 0 at the bottom). */
function rungY(i: number) {
  return BOTTOM - i * RUNG_GAP;
}

/**
 * The milk ladder drawn as a soft lavender ladder with the cow peeking over
 * the rung she is on. Completed rungs are filled violet.
 */
export function LadderScene({
  ladder,
  step,
  finished,
  hop = false,
}: {
  ladder: StepDef[];
  step: number;
  finished: boolean;
  hop?: boolean;
}) {
  const count = ladder.length;
  const top = rungY(count - 1) - 30;
  const cowRung = finished ? count - 1 : step;
  const cowY = finished ? rungY(count - 1) - 104 : rungY(cowRung) - 76;
  const height = BOTTOM + 30;
  const minY = Math.min(top, cowY) - 10;

  return (
    <svg
      viewBox={`0 ${minY} 320 ${height - minY}`}
      className="w-full h-auto"
      role="img"
      aria-label={finished ? 'The cow has climbed the whole ladder' : `The cow is on step ${step + 1} of ${count}`}
    >
      <defs>
        <linearGradient id="rail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9cdf8" />
          <stop offset="50%" stopColor="#efe9fd" />
          <stop offset="100%" stopColor="#c7b6f3" />
        </linearGradient>
        <linearGradient id="rung-done" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9a80ee" />
          <stop offset="100%" stopColor="#6f50dc" />
        </linearGradient>
        <linearGradient id="rung-todo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3effd" />
          <stop offset="100%" stopColor="#dcd2f8" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#6b4fd0" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* ground */}
      <ellipse cx="160" cy={BOTTOM + 22} rx="130" ry="8" fill="#7b5ce6" opacity="0.08" />

      {/* rails */}
      <g filter="url(#soft)">
        <rect x="132" y={top} width="12" height={BOTTOM + 22 - top} rx="6" fill="url(#rail)" />
        <rect x="196" y={top} width="12" height={BOTTOM + 22 - top} rx="6" fill="url(#rail)" />
      </g>

      {/* rungs + labels */}
      {ladder.map((s, i) => {
        const y = rungY(i);
        const done = finished || i < step;
        const current = !finished && i === step;
        return (
          <g key={i}>
            {current && <rect x="128" y={y - 9} width="84" height="18" rx="9" fill="#7b5ce6" opacity="0.18" />}
            <rect
              x="136"
              y={y - 5}
              width="68"
              height="10"
              rx="5"
              fill={done || current ? 'url(#rung-done)' : 'url(#rung-todo)'}
              filter="url(#soft)"
            />
            <circle cx="236" cy={y} r="12" fill={done || current ? '#7b5ce6' : '#ffffff'} stroke="#cfc3f5" strokeWidth={done || current ? 0 : 1.5} />
            <text
              x="236"
              y={y + 4.5}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
              fill={done || current ? '#fff' : '#8a83a3'}
            >
              {done ? '✓' : i + 1}
            </text>
            <text
              x="254"
              y={y + 5}
              fontSize="14"
              fontWeight={current ? 700 : 500}
              fontFamily="Inter, sans-serif"
              fill={current ? '#6446d6' : done ? '#1d1a2b' : '#8a83a3'}
            >
              {s.food}
            </text>
          </g>
        );
      })}

      {/* the cow, peeking over the left rail at her rung */}
      <g transform={`translate(${finished ? 122 : 46} ${cowY}) scale(${COW_SCALE})`}>
        <g className={hop ? 'animate-hop' : 'animate-bob'} style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}>
          <CowHeadShapes />
          {!finished && (
            <>
              {/* hooves holding the rail */}
              <ellipse cx="124" cy="93" rx="10" ry="7.5" fill="#ffffff" stroke="#c7b6f3" strokeWidth="1.5" />
              <ellipse cx="148" cy="93" rx="10" ry="7.5" fill="#ffffff" stroke="#c7b6f3" strokeWidth="1.5" />
            </>
          )}
          {finished && (
            <g fill="#f5c84c" transform="translate(0 -14)">
              <path d="M38 6 L46 18 L54 4 L60 18 L66 4 L74 18 L82 6 L78 26 L42 26 Z" stroke="#e0a92a" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
