import { type ReactNode, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { CowHead } from './Cow';

/** Heading with one italic violet accent word, as in the style reference. */
export function Title({ before, accent, after, className = '' }: { before?: string; accent: string; after?: string; className?: string }) {
  return (
    <h1 className={`font-serif text-[2.4rem] leading-[1.05] tracking-tight ${className}`}>
      {before && <>{before} </>}
      <span className="accent">{accent}</span>
      {after && <> {after}</>}
    </h1>
  );
}

export function Sheet({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-mist" />
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-serif text-3xl leading-tight">{title}</h2>
          <button className="icon-circle !h-9 !w-9" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}

const CONFETTI_COLOURS = ['#7b5ce6', '#a58cf0', '#cfc3f5', '#ffffff', '#f4b6d9', '#5b3fd0'];

function Confetti({ pieces = 90 }: { pieces?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.4 + Math.random() * 1.8,
        drift: `${(Math.random() - 0.5) * 120}px`,
        spin: `${(Math.random() - 0.5) * 1080}deg`,
        colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
        w: 6 + Math.random() * 6,
        round: Math.random() > 0.6,
      })),
    [pieces],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute top-0 block"
          style={{
            left: `${b.left}%`,
            width: b.w,
            height: b.round ? b.w : b.w * 1.6,
            borderRadius: b.round ? 999 : 2,
            background: b.colour,
            boxShadow: b.colour === '#ffffff' ? '0 0 0 1px #e3daf9' : undefined,
            animation: `confetti-fall ${b.duration}s cubic-bezier(.3,.6,.5,1) ${b.delay}s both`,
            ['--drift' as string]: b.drift,
            ['--spin' as string]: b.spin,
          }}
        />
      ))}
    </div>
  );
}

export interface CelebrationInfo {
  eyebrow: string;
  before?: string;
  accent: string;
  after?: string;
  message: string;
  big?: boolean;
}

export function Celebration({ info, onClose }: { info: CelebrationInfo; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#efe9fd]/80 p-6 backdrop-blur-md">
      <Confetti pieces={info.big ? 160 : 90} />
      <div className="card animate-pop relative z-[80] w-full max-w-sm p-7 text-center">
        <div className="mx-auto -mt-20 mb-2 w-fit">
          <CowHead size={info.big ? 150 : 130} className="animate-hop" />
        </div>
        <span className="eyebrow">{info.eyebrow}</span>
        <h2 className="mt-4 font-serif text-[2.2rem] leading-[1.05]">
          {info.before && <>{info.before} </>}
          <span className="accent">{info.accent}</span>
          {info.after && (/^[!?.,]/.test(info.after) ? info.after : <> {info.after}</>)}
        </h2>
        <p className="mt-3 text-muted">{info.message}</p>
        <button className="btn btn-primary mt-6 w-full" onClick={onClose}>
          Hooray!
        </button>
      </div>
    </div>
  );
}

export function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [text, onDone]);
  return (
    <div
      className="card fixed left-1/2 top-[calc(1rem+env(safe-area-inset-top))] z-[90] flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-2 px-4 py-3 text-sm font-semibold"
      style={{ animation: 'toast-in 0.3s ease-out' }}
      role="status"
    >
      <CowHead size={28} /> {text}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-1 rounded-2xl bg-lilac p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`min-h-11 flex-1 rounded-xl text-sm font-semibold transition ${
            value === o.value ? 'bg-white text-violet-dark shadow-sm' : 'text-muted'
          }`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
