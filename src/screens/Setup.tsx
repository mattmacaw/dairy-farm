import { useState } from 'react';
import { ArrowLeft, ArrowRight, Share, SquarePlus } from 'lucide-react';
import type { Profile } from '../lib/ladder';
import { CowHead } from '../components/Cow';

export function Setup({ onDone }: { onDone: (p: Profile) => void }) {
  const [page, setPage] = useState(0);
  const [name, setName] = useState('');
  const [minDays, setMinDays] = useState(3);
  const [dietitianName, setDietitianName] = useState('');
  const [dietitianPhone, setDietitianPhone] = useState('');
  const child = name.trim() || 'your little one';

  const next = () => setPage((p) => p + 1);
  const back = () => setPage((p) => p - 1);

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(1.5rem+env(safe-area-inset-top))]">
      <div className="mb-6 flex items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= page ? 'bg-violet' : 'bg-mist/60'}`} />
        ))}
      </div>

      {page === 0 && (
        <div className="flex flex-1 flex-col">
          <div className="card flex flex-1 flex-col items-center justify-center p-7 text-center">
            <CowHead size={150} className="animate-bob" />
            <span className="eyebrow mt-4">Made with love, one rung at a time</span>
            <h1 className="mt-5 font-serif text-[2.8rem] leading-[1.02]">
              Welcome to the <span className="accent">dairy</span> farm.
            </h1>
            <p className="mt-4 text-muted">
              A little helper for your milk ladder journey. Track each step, note how things went, and keep your
              recipes in one place.
            </p>
          </div>
          <button className="btn btn-primary mt-5 w-full" onClick={next}>
            Let's begin <ArrowRight size={18} />
          </button>
        </div>
      )}

      {page === 1 && (
        <form
          className="flex flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) next();
          }}
        >
          <div className="card flex-1 p-6">
            <h1 className="font-serif text-[2.4rem] leading-[1.05]">
              Who's climbing the <span className="accent">ladder</span>?
            </h1>
            <p className="mt-3 text-muted">Her name will appear around the farm.</p>
            <label className="label mt-6" htmlFor="name">
              First name
            </label>
            <input
              id="name"
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              autoFocus
              placeholder="Name"
            />
            {name.trim() && (
              <p className="mt-6 text-center font-serif text-3xl">
                {name.trim()}'s <span className="accent">Dairy</span> Farm
              </p>
            )}
          </div>
          <Nav onBack={back} nextDisabled={!name.trim()} submit />
        </form>
      )}

      {page === 2 && (
        <div className="flex flex-1 flex-col">
          <div className="card flex-1 p-6">
            <h1 className="font-serif text-[2.4rem] leading-[1.05]">
              Your <span className="accent">dietitian's</span> plan
            </h1>
            <p className="mt-3 text-muted">
              {child} will start on Step 1 with ¼ biscuit. These doses come from the iMAP milk ladder sheet. Please
              check them with your dietitian; you can change any of them later in Settings.
            </p>

            <label className="label mt-6">Days on each dose before moving on</label>
            <div className="flex items-center gap-3">
              <button type="button" className="icon-circle" onClick={() => setMinDays((d) => Math.max(1, d - 1))} aria-label="Fewer days">
                –
              </button>
              <span className="w-24 text-center text-lg font-semibold">
                {minDays} {minDays === 1 ? 'day' : 'days'}
              </span>
              <button type="button" className="icon-circle" onClick={() => setMinDays((d) => Math.min(14, d + 1))} aria-label="More days">
                +
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">Usually at least 3, as reactions can take 2–3 days to show.</p>

            <label className="label mt-6" htmlFor="dn">
              Dietitian's name (optional)
            </label>
            <input id="dn" className="field" value={dietitianName} onChange={(e) => setDietitianName(e.target.value)} />
            <label className="label mt-4" htmlFor="dp">
              Dietitian's phone (optional)
            </label>
            <input id="dp" className="field" type="tel" value={dietitianPhone} onChange={(e) => setDietitianPhone(e.target.value)} />
          </div>
          <Nav onBack={back} onNext={next} />
        </div>
      )}

      {page === 3 && (
        <div className="flex flex-1 flex-col">
          <div className="card flex-1 p-6">
            <h1 className="font-serif text-[2.4rem] leading-[1.05]">
              Keep it on your <span className="accent">home</span> screen
            </h1>
            <p className="mt-3 text-muted">
              Everything stays private on this phone. Adding the farm to your home screen keeps it safe and makes it
              open like an app.
            </p>
            <div className="mt-5 space-y-3">
              <div className="flex items-start gap-3 rounded-2xl bg-lilac-soft p-4">
                <span className="icon-circle"><Share size={18} /></span>
                <p className="text-sm">
                  <b>iPhone:</b> in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-lilac-soft p-4">
                <span className="icon-circle"><SquarePlus size={18} /></span>
                <p className="text-sm">
                  <b>Android:</b> in Chrome, tap the <b>⋮</b> menu, then <b>Add to home screen</b> or <b>Install app</b>.
                </p>
              </div>
            </div>
            <p className="mt-5 text-xs text-muted">
              This app is a diary, not medical advice. Always follow your dietitian's guidance.
            </p>
          </div>
          <div className="mt-5 flex gap-3">
            <button className="btn btn-outline" onClick={back} aria-label="Back">
              <ArrowLeft size={18} />
            </button>
            <button
              className="btn btn-primary flex-1"
              onClick={() =>
                onDone({ name: name.trim(), minDays, dietitianName: dietitianName.trim(), dietitianPhone: dietitianPhone.trim() })
              }
            >
              Open the farm <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Nav({ onBack, onNext, nextDisabled, submit }: { onBack: () => void; onNext?: () => void; nextDisabled?: boolean; submit?: boolean }) {
  return (
    <div className="mt-5 flex gap-3">
      <button type="button" className="btn btn-outline" onClick={onBack} aria-label="Back">
        <ArrowLeft size={18} />
      </button>
      <button type={submit ? 'submit' : 'button'} className="btn btn-primary flex-1" onClick={onNext} disabled={nextDisabled}>
        Next <ArrowRight size={18} />
      </button>
    </div>
  );
}
