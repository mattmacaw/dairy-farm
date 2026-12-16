import { useId } from 'react';

/**
 * A soft, clay-style cow head (white with lavender patches), drawn in a
 * 120x120 box. Used on the ladder, in celebrations and for the app icon.
 */
export function CowHead({ size = 120, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} aria-hidden="true">
      <CowHeadShapes />
    </svg>
  );
}

/** The cow's shapes as an SVG group, so it can be placed inside another SVG. */
export function CowHeadShapes() {
  const id = useId().replace(/:/g, '');
  const g = (name: string) => `${name}-${id}`;
  return (
    <g>
      <defs>
        <radialGradient id={g('head')} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#f6f2ff" />
          <stop offset="100%" stopColor="#dcd1f7" />
        </radialGradient>
        <radialGradient id={g('muzzle')} cx="45%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f1e9ff" />
          <stop offset="100%" stopColor="#c6b2f2" />
        </radialGradient>
        <radialGradient id={g('spot')} cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#c9b8f6" />
          <stop offset="100%" stopColor="#9d84e8" />
        </radialGradient>
        <linearGradient id={g('horn')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="100%" stopColor="#e8d9bf" />
        </linearGradient>
        <radialGradient id={g('ear')} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d8cdf6" />
        </radialGradient>
        <clipPath id={g('clip')}>
          <ellipse cx="60" cy="60" rx="36" ry="38" />
        </clipPath>
      </defs>

      {/* soft shadow */}
      <ellipse cx="60" cy="112" rx="30" ry="5" fill="#7b5ce6" opacity="0.12" />

      {/* horns */}
      <path d="M36 32 C30 22 32 14 38 12 C38 20 42 26 46 29 Z" fill={`url(#${g('horn')})`} />
      <path d="M84 32 C90 22 88 14 82 12 C82 20 78 26 74 29 Z" fill={`url(#${g('horn')})`} />

      {/* ears */}
      <g transform="rotate(-22 22 52)">
        <ellipse cx="22" cy="52" rx="17" ry="9" fill={`url(#${g('ear')})`} />
        <ellipse cx="24" cy="52" rx="10" ry="5" fill="#cbb9f5" />
      </g>
      <g transform="rotate(22 98 52)">
        <ellipse cx="98" cy="52" rx="17" ry="9" fill={`url(#${g('ear')})`} />
        <ellipse cx="96" cy="52" rx="10" ry="5" fill="#cbb9f5" />
      </g>

      {/* head */}
      <ellipse cx="60" cy="60" rx="36" ry="38" fill={`url(#${g('head')})`} />
      <g clipPath={`url(#${g('clip')})`}>
        <path d="M22 20 C40 18 50 30 46 42 C42 52 30 50 22 56 Z" fill={`url(#${g('spot')})`} />
        <ellipse cx="88" cy="34" rx="9" ry="7" fill={`url(#${g('spot')})`} opacity="0.9" />
      </g>

      {/* tuft */}
      <path d="M52 24 C52 16 58 14 60 20 C62 13 70 15 68 24 C64 21 56 21 52 24 Z" fill="#ffffff" />

      {/* eyes */}
      <ellipse cx="46" cy="58" rx="5.2" ry="6.4" fill="#2a2240" />
      <ellipse cx="74" cy="58" rx="5.2" ry="6.4" fill="#2a2240" />
      <circle cx="47.8" cy="55.6" r="2" fill="#fff" />
      <circle cx="75.8" cy="55.6" r="2" fill="#fff" />

      {/* cheeks */}
      <ellipse cx="35" cy="70" rx="6" ry="3.5" fill="#f4b6d9" opacity="0.55" />
      <ellipse cx="85" cy="70" rx="6" ry="3.5" fill="#f4b6d9" opacity="0.55" />

      {/* muzzle */}
      <ellipse cx="60" cy="83" rx="27" ry="17" fill={`url(#${g('muzzle')})`} />
      <ellipse cx="51" cy="80" rx="3.6" ry="2.6" fill="#8466d8" />
      <ellipse cx="69" cy="80" rx="3.6" ry="2.6" fill="#8466d8" />
      <path d="M53 89 Q60 94 67 89" stroke="#8466d8" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}
