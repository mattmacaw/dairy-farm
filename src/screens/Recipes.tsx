import { useState } from 'react';
import { ExternalLink, Plus, ShoppingBag, X } from 'lucide-react';
import type { AppState } from '../lib/ladder';

// Our own short summaries; the recipes themselves stay on the official pages.
const ALLERGY_UK_RECIPES = 'https://www.allergyuk.org/wp-content/uploads/2025/11/FINAL_Milk_Ladder_Recipes-Dec-2025.pdf';

interface StepGuide {
  about: string;
  ideas: string[];
  link?: { label: string; url: string };
}

const GUIDES: StepGuide[] = [
  {
    about: 'Milk baked for a long time inside a wheat-based biscuit. Long baking makes the milk protein easiest to tolerate.',
    ideas: ['Bake a batch and freeze them, so a dose is always ready', 'Egg-free and wheat-free versions are in the recipe sheet'],
    link: { label: 'Open the recipes (Allergy UK)', url: ALLERGY_UK_RECIPES },
  },
  {
    about: 'A muffin bakes for less time than a biscuit, so a little more milk protein gets through.',
    ideas: ['Make mini muffins so halves and quarters are easy', 'Sweet or savoury versions both count'],
    link: { label: 'Open the recipes (Allergy UK)', url: ALLERGY_UK_RECIPES },
  },
  {
    about: 'Pancakes cook briefly, so this step is a bigger jump than the muffin.',
    ideas: ['Cook a batch, cool and freeze between sheets of baking paper', 'Serve with fruit for breakfast'],
    link: { label: 'Open the recipes (Allergy UK)', url: ALLERGY_UK_RECIPES },
  },
  {
    about: 'Hard cheese such as cheddar or parmesan. Cheese baked on top of a pizza or other dish counts too.',
    ideas: ['Grated cheddar stirred into pasta', 'Cheese on toast', 'Homemade pizza with a little cheese', 'Parmesan sprinkled on vegetables'],
  },
  {
    about: 'Plain or fruit yoghurt, building up to a full 125ml pot.',
    ideas: ['Yoghurt with chopped fruit', 'Stirred into porridge', 'As a dip for soft veg sticks'],
  },
  {
    about: 'Fresh pasteurised milk or suitable infant formula: start by mixing 100ml into her usual milk replacement, building up to 200ml.',
    ideas: ['Mix into her usual bottle or cup', 'Milk on cereal or in porridge', 'White sauce on pasta'],
  },
];

/** Foods the sheet says can follow once cheese is tolerated. */
const UNLOCKED = ['Butter and spreads', 'Chocolate buttons', 'Fromage frais', 'Petits filous (watch the sugar)', 'Soft cheeses, such as cream cheese and camembert (pasteurised)'];

export function Recipes({ state, onProducts }: { state: AppState; onProducts: (step: number, products: string[]) => void }) {
  const unlocked = state.finished || state.position.step >= 4;
  return (
    <div className="space-y-4">
      <header className="pt-2">
        <span className="eyebrow">Recipes and ideas</span>
        <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02]">
          What's <span className="accent">cooking</span>?
        </h1>
      </header>

      {state.ladder.map((step, i) => {
        const guide = GUIDES[i];
        const current = !state.finished && i === state.position.step;
        return (
          <section key={i} className={`card p-5 ${current ? 'ring-2 ring-violet' : ''}`}>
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
            {guide && (
              <>
                <p className="mt-4 text-sm">{guide.about}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  {guide.ideas.map((idea) => (
                    <li key={idea} className="flex gap-2">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-violet" />
                      {idea}
                    </li>
                  ))}
                </ul>
                {guide.link && (
                  <a href={guide.link.url} target="_blank" rel="noreferrer" className="btn btn-outline mt-4 w-full !text-sm">
                    {guide.link.label} <ExternalLink size={15} />
                  </a>
                )}
              </>
            )}
            <Products products={state.products[i] ?? []} onChange={(p) => onProducts(i, p)} />
          </section>
        );
      })}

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

      <p className="px-2 pb-2 text-center text-xs text-muted">
        Only use shop-bought foods your dietitian has agreed, as the amount of milk in them varies.
      </p>
    </div>
  );
}

function Products({ products, onChange }: { products: string[]; onChange: (p: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  return (
    <div className="mt-4 border-t border-lilac pt-4">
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
