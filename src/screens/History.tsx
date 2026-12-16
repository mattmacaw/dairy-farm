import { ChevronRight, Cookie, Flag, HeartPulse, TrendingDown, TrendingUp } from 'lucide-react';
import { type AppState, type DoseEntry, type Entry, type ReactionEntry, sortEntries, stepBacks } from '../lib/ladder';
import { daysBetween, longDate, prettyDate, today } from '../lib/dates';

export function History({ state, onEdit }: { state: AppState; onEdit: (e: DoseEntry | ReactionEntry) => void }) {
  const entries = sortEntries(state.entries);
  const start = entries.at(-1)?.date ?? today();
  const doseDays = new Set(state.entries.filter((e) => e.kind === 'dose').map((e) => e.date)).size;
  const reactions = state.entries.filter((e) => e.kind === 'reaction').length;
  const ladderDays = daysBetween(start, today()) + 1;

  const byDate = new Map<string, Entry[]>();
  for (const e of entries) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e]);

  return (
    <div className="space-y-4">
      <header className="pt-2">
        <span className="eyebrow">Since {longDate(start)}</span>
        <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02]">
          The <span className="accent">journey</span> so far
        </h1>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <Stat value={ladderDays} label={ladderDays === 1 ? 'day on the ladder' : 'days on the ladder'} />
        <Stat value={state.finished ? 'Done!' : `Step ${state.position.step + 1}`} label={state.finished ? 'all steps' : 'right now'} />
        <Stat value={doseDays} label={doseDays === 1 ? 'day with a dose' : 'days with a dose'} />
        <Stat value={reactions} label={`reactions · ${stepBacks(state.entries)} step-backs`} />
      </section>

      {[...byDate].map(([date, items]) => (
        <section key={date} className="card p-4">
          <p className="mb-2 px-1 text-sm font-semibold text-muted">{prettyDate(date)}</p>
          <ul className="divide-y divide-lilac">
            {items.map((e) => (
              <li key={e.id}>
                <Row entry={e} state={state} onEdit={onEdit} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="card p-4">
      <p className="font-serif text-[2rem] leading-none text-violet">{value}</p>
      <p className="mt-1.5 text-xs text-muted">{label}</p>
    </div>
  );
}

function Row({ entry: e, state, onEdit }: { entry: Entry; state: AppState; onEdit: (e: DoseEntry | ReactionEntry) => void }) {
  if (e.kind === 'move') {
    const to = e.to ? state.ladder[e.to.step] : null;
    const text =
      e.type === 'start'
        ? 'Started the milk ladder'
        : e.type === 'finish'
          ? 'Finished the whole ladder!'
          : e.type === 'step-up'
            ? `Up to Step ${(e.to?.step ?? 0) + 1}: ${to?.food}`
            : e.type === 'step-back'
              ? `Back to Step ${(e.to?.step ?? 0) + 1}: ${to?.food}, ${to?.doses[e.to?.dose ?? 0]}`
              : e.type === 'dose-up'
                ? `New dose: ${to?.doses[e.to?.dose ?? 0]}`
                : `Back to ${to?.doses[e.to?.dose ?? 0]}`;
    const Icon = e.type === 'step-back' || e.type === 'dose-down' ? TrendingDown : e.type === 'start' || e.type === 'finish' ? Flag : TrendingUp;
    return (
      <div className="flex items-center gap-3 px-1 py-3">
        <span className="icon-circle !h-9 !w-9 !bg-violet !text-white"><Icon size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{text}</p>
          {e.note && <p className="text-sm text-muted">{e.note}</p>}
        </div>
        <span className="text-xs text-muted">{e.time}</span>
      </div>
    );
  }

  const isDose = e.kind === 'dose';
  return (
    <button className="flex w-full items-center gap-3 px-1 py-3 text-left" onClick={() => onEdit(e)}>
      <span className={`icon-circle !h-9 !w-9 ${isDose ? '' : '!bg-[#fde7ef] !text-[#b0305a]'}`}>
        {isDose ? <Cookie size={16} /> : <HeartPulse size={16} />}
      </span>
      <div className="min-w-0 flex-1">
        {isDose ? (
          <>
            <p className="font-semibold">{e.doseLabel}</p>
            <p className="text-sm text-muted">
              {e.source === 'homemade' ? 'Homemade' : 'Shop-bought'}
              {e.product ? ` · ${e.product}` : ''}
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">{e.severity.charAt(0).toUpperCase() + e.severity.slice(1)} reaction</p>
            <p className="text-sm text-muted">{e.symptoms.join(', ')}</p>
          </>
        )}
        {e.note && <p className="mt-0.5 text-sm italic text-muted">{e.note}</p>}
      </div>
      <span className="text-xs text-muted">{e.time}</span>
      <ChevronRight size={16} className="text-mist" />
    </button>
  );
}
