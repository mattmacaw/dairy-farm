import { useRef, useState } from 'react';
import { Download, Plus, Trash2, Upload, X } from 'lucide-react';
import { type AppState, type Profile, type StepDef, parseBackup } from '../lib/ladder';
import { daysBetween, longDate, today } from '../lib/dates';

export function Settings({
  state,
  onProfile,
  onLadder,
  onExport,
  onImport,
  onReset,
}: {
  state: AppState;
  onProfile: (p: Profile) => void;
  onLadder: (l: StepDef[]) => void;
  onExport: () => void;
  onImport: (s: AppState) => void;
  onReset: () => void;
}) {
  const profile = state.profile!;
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState('');
  const backupAge = state.lastBackup ? daysBetween(state.lastBackup, today()) : null;

  return (
    <div className="space-y-4">
      <header className="pt-2">
        <span className="eyebrow">Settings</span>
        <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02]">
          Farm <span className="accent">settings</span>
        </h1>
      </header>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">About {profile.name}</h2>
        <Field label="Name" value={profile.name} onChange={(name) => name.trim() && onProfile({ ...profile, name })} />
        <div>
          <span className="label">Days on each dose before the nudge</span>
          <input
            type="number"
            min={1}
            max={14}
            className="field"
            value={profile.minDays}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (n >= 1 && n <= 14) onProfile({ ...profile, minDays: n });
            }}
          />
        </div>
        <Field label="Dietitian's name" value={profile.dietitianName} onChange={(dietitianName) => onProfile({ ...profile, dietitianName })} />
        <Field label="Dietitian's phone" type="tel" value={profile.dietitianPhone} onChange={(dietitianPhone) => onProfile({ ...profile, dietitianPhone })} />
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">Doses for each step</h2>
        <p className="mt-1 text-sm text-muted">Match these to your dietitian's plan. Smallest first.</p>
        <div className="mt-4 space-y-5">
          {state.ladder.map((step, i) => (
            <StepEditor
              key={i}
              index={i}
              step={step}
              onChange={(s) => onLadder(state.ladder.map((x, j) => (j === i ? s : x)))}
            />
          ))}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Backup</h2>
        <p className="text-sm text-muted">
          Everything is saved only on this phone. Save a backup now and then (to iCloud, Google Drive or an email to
          yourself) so nothing is lost if the phone changes.
          {state.lastBackup
            ? ` Last backup: ${longDate(state.lastBackup)}${backupAge ? ` (${backupAge} days ago)` : ''}.`
            : ' No backup saved yet.'}
        </p>
        <button className="btn btn-primary w-full" onClick={onExport}>
          <Download size={18} /> Save a backup
        </button>
        <button className="btn btn-outline w-full" onClick={() => fileRef.current?.click()}>
          <Upload size={18} /> Restore from a backup
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              const restored = parseBackup(await file.text());
              if (confirm('Replace everything on this phone with this backup?')) onImport(restored);
              setImportError('');
            } catch (err) {
              setImportError(err instanceof Error ? err.message : 'Could not read that file.');
            }
          }}
        />
        {importError && <p className="text-sm text-[#b0305a]">{importError}</p>}
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">About this app</h2>
        <p className="text-sm text-muted">
          This app is a diary, not medical advice. Always follow your dietitian's guidance. The ladder follows the iMAP
          milk ladder for mild to moderate non-IgE cow's milk allergy.
        </p>
        <button
          className="btn btn-ghost -ml-3 !text-[#b0305a]"
          onClick={() => {
            if (confirm('Delete all data and start again? This cannot be undone. Save a backup first if you might want it.')) onReset();
          }}
        >
          <Trash2 size={16} /> Delete all data
        </button>
      </section>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  const [v, setV] = useState(value);
  return (
    <div>
      <span className="label">{label}</span>
      <input className="field" type={type} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => v !== value && onChange(v.trim())} />
    </div>
  );
}

function StepEditor({ index, step, onChange }: { index: number; step: StepDef; onChange: (s: StepDef) => void }) {
  const [draft, setDraft] = useState('');
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">
        Step {index + 1}: <span className="font-serif text-lg italic text-violet">{step.title}</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {step.doses.map((d, j) => (
          <li key={`${d}-${j}`} className="flex items-center gap-1 rounded-full bg-lilac-soft py-1 pl-3 pr-1 text-sm">
            {d}
            {step.doses.length > 1 && (
              <button
                className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-lilac"
                onClick={() => onChange({ ...step, doses: step.doses.filter((_, k) => k !== j) })}
                aria-label={`Remove ${d}`}
              >
                <X size={13} />
              </button>
            )}
          </li>
        ))}
      </ul>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const t = draft.trim();
          if (t && !step.doses.includes(t)) onChange({ ...step, doses: [...step.doses, t] });
          setDraft('');
        }}
      >
        <input className="field !min-h-10 !py-1.5 !text-sm" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Add a dose, e.g. ${step.doses.at(-1)}`} />
        <button className="btn btn-outline !min-h-10 !px-3" type="submit" aria-label="Add dose">
          <Plus size={16} />
        </button>
      </form>
    </div>
  );
}
