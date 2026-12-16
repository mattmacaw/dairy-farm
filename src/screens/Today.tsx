import { BookOpen, Check, ChevronRight, ChevronsUp, Cookie, HeartPulse, Sparkles, Undo2 } from 'lucide-react';
import { RECIPES } from '../lib/recipes';
import {
  type AppState,
  daysOnDose,
  daysOnStep,
  doseLabel,
  nextPosition,
  readyToTalk,
  reactionsSinceLastMove,
} from '../lib/ladder';
import { longDate, today } from '../lib/dates';
import { LadderScene } from '../components/LadderScene';

export function Today({
  state,
  hop,
  onDose,
  onReaction,
  onRecipes,
  onUp,
  onBack,
}: {
  state: AppState;
  hop: boolean;
  onDose: () => void;
  onReaction: () => void;
  onRecipes: () => void;
  onUp: () => void;
  onBack: () => void;
}) {
  const name = state.profile?.name ?? '';
  const step = state.ladder[state.position.step]!;
  const dose = doseLabel(state.ladder, state.position);
  const dosedToday = state.entries.some((e) => e.kind === 'dose' && e.date === today());
  const onDoseDays = daysOnDose(state);
  const onStepDays = daysOnStep(state);
  const reactions = reactionsSinceLastMove(state);
  const next = nextPosition(state.ladder, state.position);
  const nextLabel = next
    ? next.step > state.position.step
      ? `Move up to Step ${next.step + 1}: ${state.ladder[next.step]?.food}`
      : `Move up to ${state.ladder[next.step]?.doses[next.dose]}`
    : 'Finish the ladder';
  const canGoBack = state.position.step > 0 || state.position.dose > 0;
  const stepRecipes = RECIPES.filter((r) => r.step === state.position.step).length;

  return (
    <div className="space-y-4">
      <header className="pt-2">
        <span className="eyebrow">{longDate(today())}</span>
        <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02]">
          {name}'s <span className="accent">Dairy</span> Farm
        </h1>
      </header>

      <section className="card px-3 pb-1 pt-4">
        <LadderScene ladder={state.ladder} step={state.position.step} finished={state.finished} hop={hop} />
      </section>

      {state.finished ? (
        <section className="card p-6 text-center">
          <span className="eyebrow">Milk ladder complete</span>
          <h2 className="mt-4 font-serif text-[2.2rem] leading-[1.05]">
            {name} climbed the <span className="accent">whole</span> ladder!
          </h2>
          <p className="mt-3 text-muted">What a superstar. Keep milk in her everyday diet as your dietitian advises.</p>
          <button className="btn btn-ghost mt-3" onClick={onBack}>
            <Undo2 size={16} /> Go back a step
          </button>
        </section>
      ) : (
        <>
          <section className="card p-5">
            <div className="flex items-start gap-3">
              <span className="icon-circle"><Cookie size={20} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted">
                  Step {state.position.step + 1} of {state.ladder.length}
                </p>
                <h2 className="font-serif text-[2rem] leading-tight">
                  <span className="accent">{step.title}</span>
                </h2>
                <p className="mt-1 text-lg font-semibold">{dose}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-muted">
                  <span className="rounded-full bg-lilac-soft px-2.5 py-1">{dayText(onDoseDays)} on this dose</span>
                  <span className="rounded-full bg-lilac-soft px-2.5 py-1">{dayText(onStepDays)} on Step {state.position.step + 1}</span>
                </div>
              </div>
            </div>

            {dosedToday ? (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-lilac-soft p-4">
                <span className="icon-circle !bg-violet !text-white"><Check size={20} /></span>
                <div className="flex-1">
                  <p className="font-semibold">Today's dose is done</p>
                  <button className="text-sm font-medium text-violet-dark underline-offset-2 hover:underline" onClick={onDose}>
                    Log another
                  </button>
                </div>
              </div>
            ) : (
              <button className="btn btn-primary mt-5 w-full" onClick={onDose}>
                <Check size={18} /> Gave today's dose
              </button>
            )}
            <button className="btn btn-outline mt-3 w-full" onClick={onReaction}>
              <HeartPulse size={18} /> Any reactions?
            </button>
            <button className="mt-4 flex w-full items-center gap-3 border-t border-lilac pt-4 text-left" onClick={onRecipes}>
              <span className="icon-circle !h-9 !w-9"><BookOpen size={17} /></span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">
                  {stepRecipes} {step.food.toLowerCase()} {stepRecipes === 1 ? 'recipe' : 'recipes'}
                </span>
                <span className="block text-xs text-muted">See what to make for Step {state.position.step + 1}</span>
              </span>
              <ChevronRight size={18} className="text-violet" />
            </button>
          </section>

          {readyToTalk(state) && (
            <section className="card flex items-start gap-3 p-5">
              <span className="icon-circle"><Sparkles size={20} /></span>
              <div>
                <p className="font-semibold">No reactions for {onDoseDays} days</p>
                <p className="mt-1 text-sm text-muted">Ready to talk to your dietitian about the next dose?</p>
              </div>
            </section>
          )}
          {reactions.length > 0 && (
            <section className="card flex items-start gap-3 p-5">
              <span className="icon-circle"><HeartPulse size={20} /></span>
              <div>
                <p className="font-semibold">
                  {reactions.length} {reactions.length === 1 ? 'reaction' : 'reactions'} logged on this dose
                </p>
                <p className="mt-1 text-sm text-muted">Worth mentioning to your dietitian before moving on.</p>
              </div>
            </section>
          )}

          <section className="card p-5">
            <p className="font-semibold">Moving on</p>
            <p className="mt-1 text-sm text-muted">When your dietitian says so.</p>
            <button className="btn btn-outline mt-4 w-full" onClick={onUp}>
              <ChevronsUp size={18} /> {nextLabel}
            </button>
            {canGoBack && (
              <button className="btn btn-ghost mt-2 w-full" onClick={onBack}>
                <Undo2 size={16} /> Go back a step
              </button>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function dayText(n: number) {
  return `${n} ${n === 1 ? 'day' : 'days'}`;
}
