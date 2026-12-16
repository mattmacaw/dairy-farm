import { useState } from 'react';
import { Phone, TriangleAlert } from 'lucide-react';
import {
  type AppState,
  type DoseEntry,
  type Position,
  type ReactionEntry,
  type Severity,
  type Source,
  SYMPTOMS,
  doseLabel,
  isUrgent,
  newId,
} from '../lib/ladder';
import { nowTime, today } from '../lib/dates';
import { Segmented, Sheet } from '../components/ui';

export function DoseSheet({
  state,
  existing,
  onSave,
  onDelete,
  onClose,
}: {
  state: AppState;
  existing?: DoseEntry;
  onSave: (e: DoseEntry) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}) {
  const stepIndex = existing?.step ?? state.position.step;
  const step = state.ladder[stepIndex];
  const products = state.products[stepIndex] ?? [];
  const [date, setDate] = useState(existing?.date ?? today());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [label, setLabel] = useState(existing?.doseLabel ?? doseLabel(state.ladder, state.position));
  const [source, setSource] = useState<Source>(existing?.source ?? 'homemade');
  const [product, setProduct] = useState(existing?.product ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const doses = step?.doses.includes(label) || !label ? (step?.doses ?? []) : [...(step?.doses ?? []), label];

  return (
    <Sheet title={existing ? 'Edit dose' : <>Today's <span className="accent">dose</span></>} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            id: existing?.id ?? newId(),
            kind: 'dose',
            date,
            time,
            step: stepIndex,
            doseLabel: label,
            source,
            ...(product.trim() ? { product: product.trim() } : {}),
            ...(note.trim() ? { note: note.trim() } : {}),
          });
        }}
      >
        <p className="text-sm text-muted">
          Step {stepIndex + 1}: {step?.food}
        </p>
        <div>
          <span className="label">Amount</span>
          <div className="flex flex-wrap gap-2">
            {doses.map((d) => (
              <button key={d} type="button" className="chip" aria-pressed={d === label} onClick={() => setLabel(d)}>
                {d}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Made</span>
          <Segmented<Source>
            value={source}
            onChange={setSource}
            options={[
              { value: 'homemade', label: 'Homemade' },
              { value: 'shop', label: 'Shop-bought' },
            ]}
          />
        </div>
        <div>
          <label className="label" htmlFor="product">
            {source === 'homemade' ? 'Recipe used (optional)' : 'Product (optional)'}
          </label>
          <input
            id="product"
            className="field"
            list="products"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder={source === 'homemade' ? 'e.g. iMAP recipe, egg-free' : 'e.g. brand and product'}
          />
          <datalist id="products">
            {products.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>
        <DateTime date={date} time={time} setDate={setDate} setTime={setTime} />
        <Note value={note} onChange={setNote} />
        <button className="btn btn-primary w-full" type="submit">
          {existing ? 'Save changes' : 'Save dose'}
        </button>
        {existing && onDelete && <DeleteButton onDelete={() => onDelete(existing.id)} />}
      </form>
    </Sheet>
  );
}

export function ReactionSheet({
  state,
  existing,
  onSave,
  onDelete,
  onClose,
}: {
  state: AppState;
  existing?: ReactionEntry;
  onSave: (e: ReactionEntry) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}) {
  const [symptoms, setSymptoms] = useState<string[]>(existing?.symptoms ?? []);
  const [severity, setSeverity] = useState<Severity>(existing?.severity ?? 'mild');
  const [date, setDate] = useState(existing?.date ?? today());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [note, setNote] = useState(existing?.note ?? '');
  const urgent = isUrgent(symptoms, severity);
  const toggle = (s: string) => setSymptoms((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  return (
    <Sheet title={existing ? 'Edit reaction' : <>Log a <span className="accent">reaction</span></>} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            id: existing?.id ?? newId(),
            kind: 'reaction',
            date,
            time,
            symptoms,
            severity,
            ...(note.trim() ? { note: note.trim() } : {}),
          });
        }}
      >
        <div>
          <span className="label">What did you notice?</span>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS.map((s) => (
              <button key={s} type="button" className="chip" aria-pressed={symptoms.includes(s)} onClick={() => toggle(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">How bad?</span>
          <Segmented<Severity>
            value={severity}
            onChange={setSeverity}
            options={[
              { value: 'mild', label: 'Mild' },
              { value: 'moderate', label: 'Moderate' },
              { value: 'severe', label: 'Severe' },
            ]}
          />
        </div>
        {urgent && <Emergency state={state} />}
        <DateTime date={date} time={time} setDate={setDate} setTime={setTime} />
        <Note value={note} onChange={setNote} />
        <button className="btn btn-primary w-full" type="submit" disabled={symptoms.length === 0}>
          {existing ? 'Save changes' : 'Save reaction'}
        </button>
        {existing && onDelete && <DeleteButton onDelete={() => onDelete(existing.id)} />}
      </form>
    </Sheet>
  );
}

export function Emergency({ state }: { state: AppState }) {
  const name = state.profile?.name || 'your child';
  const phone = state.profile?.dietitianPhone;
  return (
    <div className="rounded-2xl border-2 border-[#e36a8f] bg-[#fff0f4] p-4" role="alert">
      <div className="flex items-center gap-2 font-semibold text-[#b0305a]">
        <TriangleAlert size={20} /> Stop the milk ladder
      </div>
      <p className="mt-2 text-sm">
        Contact your GP or dietitian before giving any more. If {name} has trouble breathing, swelling of the face or
        lips, or is very floppy or pale, <b>call 999</b>.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href="tel:999" className="btn btn-primary !min-h-10 !bg-[#c93d6a] !shadow-none">
          <Phone size={16} /> Call 999
        </a>
        {phone && (
          <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn-outline !min-h-10">
            <Phone size={16} /> {state.profile?.dietitianName || 'Dietitian'}
          </a>
        )}
      </div>
    </div>
  );
}

export function MoveSheet({
  state,
  to,
  kind,
  onConfirm,
  onClose,
}: {
  state: AppState;
  to: Position | null;
  kind: 'up' | 'back';
  onConfirm: (note?: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const from = state.position;
  const fromStep = state.ladder[from.step];
  const toStep = to ? state.ladder[to.step] : null;
  const name = state.profile?.name ?? '';

  let title;
  let body: string;
  if (kind === 'back') {
    title = <>Go <span className="accent">back</span> a step?</>;
    body =
      to && to.step < from.step
        ? `${name} will go back to Step ${to.step + 1}: ${toStep?.food}, ${toStep?.doses[to.dose]}. That's completely normal: lots of little ones go up and down a few times.`
        : `${name} will go back to ${to ? toStep?.doses[to.dose] : ''}. That's completely normal.`;
  } else if (to === null) {
    title = <>The <span className="accent">top</span> of the ladder!</>;
    body = `${name} has finished Step ${from.step + 1}. Mark the whole ladder as complete?`;
  } else if (to.step > from.step) {
    title = <>Up to Step {to.step + 1}: <span className="accent">{toStep?.title}</span></>;
    body = `${name} will start Step ${to.step + 1} with ${toStep?.doses[to.dose]}.`;
  } else {
    title = <>Next <span className="accent">dose</span></>;
    body = `From ${fromStep?.doses[from.dose]} to ${toStep?.doses[to.dose]}.`;
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <p className="text-muted">{body}</p>
      {kind === 'up' && <p className="mt-3 text-sm text-muted">Only move on when your dietitian is happy for you to.</p>}
      {kind === 'back' && (
        <div className="mt-5">
          <label className="label" htmlFor="reason">
            Reason (optional)
          </label>
          <input id="reason" className="field" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. rash after muffin" />
        </div>
      )}
      <button className="btn btn-primary mt-6 w-full" onClick={() => onConfirm(reason.trim() || undefined)}>
        {kind === 'back' ? 'Go back' : to === null ? 'We did it!' : 'Move up'}
      </button>
      <button className="btn btn-ghost mt-2 w-full" onClick={onClose}>
        Not yet
      </button>
    </Sheet>
  );
}

function DateTime({ date, time, setDate, setTime }: { date: string; time: string; setDate: (v: string) => void; setTime: (v: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="label" htmlFor="date">Date</label>
        <input id="date" type="date" className="field" value={date} max={today()} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="time">Time</label>
        <input id="time" type="time" className="field" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} />
      </div>
    </div>
  );
}

function Note({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label" htmlFor="note">Notes (optional)</label>
      <textarea id="note" className="field min-h-20" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <button
      type="button"
      className="btn btn-ghost w-full !text-[#b0305a]"
      onClick={() => {
        if (confirm('Delete this entry?')) onDelete();
      }}
    >
      Delete entry
    </button>
  );
}
