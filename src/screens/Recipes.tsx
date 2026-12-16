import { useState } from 'react';
import { ChevronRight, Clock, ExternalLink, Lightbulb, Plus, ShoppingBag, X } from 'lucide-react';
import type { AppState } from '../lib/ladder';
import { GOOD_TO_KNOW, RECIPES, type Recipe, TAGS, type Tag } from '../lib/recipes';
import { Sheet } from '../components/ui';

/** What each step is about, in a line. */
const STEP_ABOUT = [
  'Milk baked for a long time inside a wheat-based biscuit: the gentlest start.',
  'Muffins bake for less time than biscuits, so a little more milk protein gets through.',
  'Pancakes cook briefly, so this is a bigger jump. Oven-baked mash is a savoury swap.',
  'Hard cheese such as cheddar or parmesan. Cheese baked on pizza counts too.',
  'Plain or fruit yoghurt, building up to a full 125ml pot.',
  'Fresh pasteurised milk, mixed into her usual drink and building up to 200ml.',
];

/** Foods the sheet says can follow once cheese is tolerated. */
const UNLOCKED = ['Butter and spreads', 'Chocolate buttons', 'Fromage frais', 'Petits filous (watch the sugar)', 'Soft cheeses, such as cream cheese and camembert (pasteurised)'];

export function Recipes({
  state,
  onProducts,
}: {
  state: AppState;
  onProducts: (step: number, products: string[]) => void;
}) {
  const [filter, setFilter] = useState<Tag | null>(null);
  const [open, setOpen] = useState<Recipe | null>(null);
  const [tipsOpen, setTipsOpen] = useState(false);
  const unlocked = state.finished || state.position.step >= 4;

  return (
    <div className="space-y-4">
      <header className="pt-2">
        <span className="eyebrow">{RECIPES.length} recipes and counting</span>
        <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02]">
          What's <span className="accent">cooking</span>?
        </h1>
      </header>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button className="chip shrink-0" aria-pressed={filter === null} onClick={() => setFilter(null)}>
          All
        </button>
        {TAGS.map((t) => (
          <button key={t} className="chip shrink-0 whitespace-nowrap" aria-pressed={filter === t} onClick={() => setFilter(filter === t ? null : t)}>
            {t}
          </button>
        ))}
      </div>

      <section className="card p-5">
        <button className="flex w-full items-center gap-3 text-left" onClick={() => setTipsOpen((o) => !o)} aria-expanded={tipsOpen}>
          <span className="icon-circle"><Lightbulb size={20} /></span>
          <span className="flex-1 font-semibold">Good to know before baking</span>
          <ChevronRight size={18} className={`text-muted transition ${tipsOpen ? 'rotate-90' : ''}`} />
        </button>
        {tipsOpen && (
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {GOOD_TO_KNOW.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet" />
                {t}
              </li>
            ))}
          </ul>
        )}
      </section>

      {state.ladder.map((step, i) => {
        const current = !state.finished && i === state.position.step;
        const recipes = RECIPES.filter((r) => r.step === i && (!filter || r.tags.includes(filter)));
        if (filter && recipes.length === 0) return null;
        return (
          <section key={i} id={`step-${i}`} className={`card scroll-mt-4 p-5 ${current ? 'ring-2 ring-violet' : ''}`}>
            <div className="flex items-center gap-3">
              <span className={`icon-circle font-bold ${current ? '!bg-violet !text-white' : ''}`}>{i + 1}</span>
              <div>
                <h2 className="font-serif text-[1.8rem] leading-none">
                  <span className="accent">{step.title}</span>
                </h2>
                <p className="mt-1 text-sm text-muted">Up to {step.doses.at(-1)}</p>
              </div>
              {current && <span className="ml-auto rounded-full bg-lilac px-3 py-1 text-xs font-semibold text-violet-dark">Now</span>}
            </div>
            {STEP_ABOUT[i] && !filter && <p className="mt-4 text-sm">{STEP_ABOUT[i]}</p>}

            <ul className="mt-3 divide-y divide-lilac">
              {recipes.map((r) => (
                <li key={r.id}>
                  <button className="flex w-full items-center gap-3 py-3 text-left" onClick={() => setOpen(r)}>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{r.title}</p>
                      <p className="text-sm text-muted">
                        {r.makes}
                        {r.source ? ' · iMAP recipe' : ''}
                      </p>
                    </div>
                    <ChevronRight size={18} className="text-mist" />
                  </button>
                </li>
              ))}
            </ul>

            {!filter && <Products products={state.products[i] ?? []} onChange={(p) => onProducts(i, p)} />}
          </section>
        );
      })}

      {!filter && (
        <section className={`card p-5 ${unlocked ? '' : 'opacity-60'}`}>
          <span className="eyebrow">{unlocked ? 'Unlocked after cheese' : 'Unlocks at Step 5'}</span>
          <p className="mt-3 text-sm">Once cheese is going well, the sheet suggests these foods can join in too:</p>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            {UNLOCKED.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet" />
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="px-2 pb-2 text-center text-xs text-muted">
        For steps 1–3 the recipe is the dose, so keep to the quantities. Only use shop-bought foods your dietitian has agreed.
      </p>

      {open && <RecipeSheet recipe={open} stepTitle={state.ladder[open.step]?.title ?? ''} onClose={() => setOpen(null)} />}
    </div>
  );
}

function RecipeSheet({ recipe: r, stepTitle, onClose }: { recipe: Recipe; stepTitle: string; onClose: () => void }) {
  const [have, setHave] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setHave((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <Sheet title={r.title} onClose={onClose}>
      <p className="-mt-2 text-sm text-muted">
        Step {r.step + 1}: {stepTitle}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {r.tags.map((t) => (
          <span key={t} className="rounded-full bg-lilac px-2.5 py-1 text-xs font-semibold text-violet-dark">
            {t}
          </span>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-2xl bg-lilac-soft p-3">
          <p className="text-xs text-muted">Makes</p>
          <p className="font-semibold">{r.makes}</p>
        </div>
        {r.time && (
          <div className="rounded-2xl bg-lilac-soft p-3">
            <p className="flex items-center gap-1 text-xs text-muted"><Clock size={12} /> Time</p>
            <p className="font-semibold">{r.time}</p>
          </div>
        )}
      </div>
      <p className="mt-2 rounded-2xl border-[1.5px] border-mist bg-white p-3 text-sm font-semibold text-violet-dark">{r.dose}</p>

      <h3 className="mt-6 font-serif text-2xl">Ingredients</h3>
      <ul className="mt-2 space-y-1">
        {r.ingredients.map((ing, i) => (
          <li key={i}>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl px-1 py-1.5">
              <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#7b5ce6]" checked={have.has(i)} onChange={() => toggle(i)} />
              <span className={`text-sm ${have.has(i) ? 'text-muted line-through' : ''}`}>{ing}</span>
            </label>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 font-serif text-2xl">Method</h3>
      <ol className="mt-2 space-y-3">
        {r.method.map((m, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet text-xs font-bold text-white">{i + 1}</span>
            <span className="pt-0.5">{m}</span>
          </li>
        ))}
      </ol>

      {r.tips && r.tips.length > 0 && (
        <div className="mt-6 rounded-2xl bg-lilac-soft p-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><Lightbulb size={16} className="text-violet" /> Tips</p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            {r.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      {r.source && (
        <a href={r.source.url} target="_blank" rel="noreferrer" className="mt-5 flex items-start gap-2 text-xs text-muted underline-offset-2 hover:underline">
          <ExternalLink size={14} className="mt-0.5 shrink-0" /> {r.source.label}
        </a>
      )}
    </Sheet>
  );
}

function Products({ products, onChange }: { products: string[]; onChange: (p: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  return (
    <div className="mt-3 border-t border-lilac pt-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <ShoppingBag size={16} className="text-violet" /> Shop-bought, OK'd by dietitian
      </p>
      {products.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {products.map((p) => (
            <li key={p} className="flex items-center gap-1 rounded-full bg-lilac-soft py-1 pl-3 pr-1 text-sm">
              {p}
              <button className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-lilac" onClick={() => onChange(products.filter((x) => x !== p))} aria-label={`Remove ${p}`}>
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = text.trim();
            if (t && !products.includes(t)) onChange([...products, t]);
            setText('');
            setAdding(false);
          }}
        >
          <input className="field !min-h-10 !py-1.5" value={text} onChange={(e) => setText(e.target.value)} autoFocus placeholder="Brand and product" />
          <button className="btn btn-primary !min-h-10 !px-4" type="submit">Add</button>
        </form>
      ) : (
        <button className="btn btn-ghost -ml-3 mt-1 !text-sm" onClick={() => setAdding(true)}>
          <Plus size={15} /> Add a product
        </button>
      )}
    </div>
  );
}
