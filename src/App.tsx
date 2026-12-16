import { useCallback, useEffect, useState } from 'react';
import { BookOpen, CalendarDays, Home, Settings as SettingsIcon } from 'lucide-react';
import { type DoseEntry, type Position, type ReactionEntry, backPosition, initialState, nextPosition } from './lib/ladder';
import { completeSetup, deleteEntry, move, saveEntry, setProducts, updateLadder, updateProfile } from './lib/actions';
import { downloadBackup, useAppState } from './lib/store';
import { today } from './lib/dates';
import { Celebration, type CelebrationInfo, Toast } from './components/ui';
import { Setup } from './screens/Setup';
import { Today } from './screens/Today';
import { Recipes } from './screens/Recipes';
import { History } from './screens/History';
import { Settings } from './screens/Settings';
import { DoseSheet, MoveSheet, ReactionSheet } from './screens/Sheets';

type Tab = 'today' | 'recipes' | 'history' | 'settings';
type SheetState =
  | { kind: 'dose'; existing?: DoseEntry }
  | { kind: 'reaction'; existing?: ReactionEntry }
  | { kind: 'move'; to: Position | null; dir: 'up' | 'back' }
  | null;

export default function App() {
  const { state, update, replace } = useAppState();
  const [tab, setTab] = useState<Tab>('today');
  const [sheet, setSheet] = useState<SheetState>(null);
  const [celebration, setCelebration] = useState<CelebrationInfo | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hop, setHop] = useState(false);
  const name = state.profile?.name ?? '';

  useEffect(() => {
    document.title = name ? `${name}'s Dairy Farm` : 'Dairy Farm';
  }, [name]);

  // Changing tab starts at the top, unless we were sent to a step's recipes.
  const [recipeStep, setRecipeStep] = useState<number | null>(null);
  useEffect(() => {
    const target = tab === 'recipes' && recipeStep !== null ? document.getElementById(`step-${recipeStep}`) : null;
    if (target) target.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0 });
  }, [tab, recipeStep]);

  const goTo = (next: Tab) => {
    setRecipeStep(null);
    setTab(next);
  };

  const clearToast = useCallback(() => setToast(null), []);
  const closeSheet = useCallback(() => setSheet(null), []);

  if (!state.profile) {
    return (
      <>
        <Setup
          onDone={(p) => {
            update((s) => completeSetup(s, p));
            setCelebration({
              eyebrow: 'Welcome to the farm',
              before: `Let's climb, ${p.name}!`,
              accent: 'Step 1',
              after: 'starts now.',
              message: `First up: biscuits, starting with ¼ biscuit. Every rung ${p.name} climbs will be celebrated here.`,
            });
          }}
        />
      </>
    );
  }

  const doMove = (to: Position | null, note?: string) => {
    const from = state.position;
    update((s) => move(s, to, note));
    setSheet(null);
    setTab('today');
    if (to === null) {
      setCelebration({
        eyebrow: 'Milk ladder complete',
        before: name,
        accent: 'climbed',
        after: 'the whole ladder!',
        message: 'Every single rung. What a superstar. Screenshot this one for the memory box.',
        big: true,
      });
    } else if (to.step > from.step) {
      const step = state.ladder[to.step]!;
      setCelebration({
        eyebrow: `Step ${to.step + 1} of ${state.ladder.length}`,
        before: `${name} reached`,
        accent: step.title,
        after: '!',
        message: `A whole new rung! ${step.food} starts with ${step.doses[to.dose]}.`,
      });
      setHop(true);
      setTimeout(() => setHop(false), 2500);
    } else if (to.step === from.step && to.dose > from.dose) {
      setToast(`New dose: ${state.ladder[to.step]?.doses[to.dose]}`);
      setHop(true);
      setTimeout(() => setHop(false), 2500);
    } else {
      setToast('Back a step. That’s all part of the climb.');
    }
  };

  return (
    <div className="mx-auto min-h-dvh max-w-md px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))]">
      {tab === 'today' && (
        <Today
          state={state}
          hop={hop}
          onDose={() => setSheet({ kind: 'dose' })}
          onReaction={() => setSheet({ kind: 'reaction' })}
          onRecipes={() => {
            setRecipeStep(state.position.step);
            setTab('recipes');
          }}
          onUp={() => setSheet({ kind: 'move', to: nextPosition(state.ladder, state.position), dir: 'up' })}
          onBack={() =>
            setSheet({
              kind: 'move',
              to: state.finished
                ? { step: state.ladder.length - 1, dose: Math.max((state.ladder.at(-1)?.doses.length ?? 1) - 1, 0) }
                : backPosition(state.ladder, state.position),
              dir: 'back',
            })
          }
        />
      )}
      {tab === 'recipes' && <Recipes state={state} onProducts={(step, p) => update((s) => setProducts(s, step, p))} />}
      {tab === 'history' && <History state={state} onEdit={(e) => setSheet(e.kind === 'dose' ? { kind: 'dose', existing: e } : { kind: 'reaction', existing: e })} />}
      {tab === 'settings' && (
        <Settings
          state={state}
          onProfile={(p) => update((s) => updateProfile(s, p))}
          onLadder={(l) => update((s) => updateLadder(s, l))}
          onExport={() => {
            downloadBackup(state);
            update((s) => ({ ...s, lastBackup: today() }));
          }}
          onImport={(s) => {
            replace(s);
            setToast('Backup restored');
          }}
          onReset={() => {
            replace(initialState());
            setTab('today');
          }}
        />
      )}

      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="card flex justify-around p-1.5">
          {(
            [
              ['today', 'Today', Home],
              ['recipes', 'Recipes', BookOpen],
              ['history', 'History', CalendarDays],
              ['settings', 'Settings', SettingsIcon],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => goTo(id)}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.7rem] font-semibold transition ${
                tab === id ? 'bg-lilac text-violet-dark' : 'text-muted'
              }`}
              aria-current={tab === id ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={tab === id ? 2.4 : 1.8} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {sheet?.kind === 'dose' && (
        <DoseSheet
          state={state}
          existing={sheet.existing}
          onClose={closeSheet}
          onDelete={(id) => {
            update((s) => deleteEntry(s, id));
            setSheet(null);
          }}
          onSave={(e) => {
            const first = !state.entries.some((x) => x.kind === 'dose');
            update((s) => saveEntry(s, e));
            setSheet(null);
            if (!sheet.existing) setToast(first ? `${name}'s very first dose! 🎉` : 'Dose saved. Well done!');
          }}
        />
      )}
      {sheet?.kind === 'reaction' && (
        <ReactionSheet
          state={state}
          existing={sheet.existing}
          onClose={closeSheet}
          onDelete={(id) => {
            update((s) => deleteEntry(s, id));
            setSheet(null);
          }}
          onSave={(e) => {
            update((s) => saveEntry(s, e));
            setSheet(null);
            if (!sheet.existing) setToast('Reaction noted');
          }}
        />
      )}
      {sheet?.kind === 'move' && (
        <MoveSheet state={state} to={sheet.to} kind={sheet.dir} onClose={closeSheet} onConfirm={(note) => doMove(sheet.to, note)} />
      )}

      {celebration && <Celebration info={celebration} onClose={() => setCelebration(null)} />}
      {toast && <Toast text={toast} onDone={clearToast} />}
    </div>
  );
}
