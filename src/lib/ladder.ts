// The milk ladder: default steps, app state shape, and the pure rules for
// moving between doses and steps. Everything here is plain data + functions so
// it can be unit-tested without React or the browser.

export interface StepDef {
  /** Short food name, used in headings: "Step 2: Muffin". */
  food: string;
  /** Plural/serving word for headings, e.g. "Muffins". */
  title: string;
  /** Dose labels in order, smallest first. Editable in Settings. */
  doses: string[];
}

export const DEFAULT_LADDER: StepDef[] = [
  { food: 'Biscuit', title: 'Biscuits', doses: ['¼ biscuit', '½ biscuit', '1 biscuit', '2 biscuits', '3 biscuits'] },
  { food: 'Muffin', title: 'Muffins', doses: ['¼ muffin', '½ muffin', '1 muffin'] },
  { food: 'Pancake', title: 'Pancakes', doses: ['¼ pancake', '½ pancake', '1 pancake'] },
  { food: 'Cheese', title: 'Cheese', doses: ['5g cheese', '10g cheese', '15g cheese'] },
  { food: 'Yoghurt', title: 'Yoghurt', doses: ['30ml yoghurt', '60ml yoghurt', '125ml yoghurt'] },
  { food: 'Milk', title: 'Milk', doses: ['100ml milk', '150ml milk', '200ml milk'] },
];

export interface Position {
  step: number; // index into ladder
  dose: number; // index into ladder[step].doses
}

export type Source = 'homemade' | 'shop';
export type Severity = 'mild' | 'moderate' | 'severe';
export type MoveType = 'start' | 'dose-up' | 'step-up' | 'step-back' | 'dose-down' | 'finish';

interface EntryBase {
  id: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** Local time, HH:MM. */
  time: string;
  note?: string;
}

export interface DoseEntry extends EntryBase {
  kind: 'dose';
  step: number;
  doseLabel: string;
  source: Source;
  /** Recipe or product used. */
  product?: string;
}

export interface ReactionEntry extends EntryBase {
  kind: 'reaction';
  symptoms: string[];
  severity: Severity;
}

export interface MoveEntry extends EntryBase {
  kind: 'move';
  type: MoveType;
  from: Position | null;
  to: Position | null; // null = finished the ladder
}

export type Entry = DoseEntry | ReactionEntry | MoveEntry;

export interface Profile {
  name: string;
  minDays: number;
  dietitianName: string;
  dietitianPhone: string;
}

export interface AppState {
  version: 1;
  profile: Profile | null;
  ladder: StepDef[];
  position: Position;
  finished: boolean;
  entries: Entry[];
  /** Dietitian-approved shop products, keyed by step index. */
  products: Record<number, string[]>;
  /** ISO date of the last backup export, for the reminder. */
  lastBackup: string | null;
}

export function initialState(): AppState {
  return {
    version: 1,
    profile: null,
    ladder: structuredClone(DEFAULT_LADDER),
    position: { step: 0, dose: 0 },
    finished: false,
    entries: [],
    products: {},
    lastBackup: null,
  };
}

// ---------------------------------------------------------------------------
// Moving around the ladder

export function doseLabel(ladder: StepDef[], pos: Position): string {
  return ladder[pos.step]?.doses[pos.dose] ?? '';
}

/** The next dose, or the first dose of the next step; null when at the very top. */
export function nextPosition(ladder: StepDef[], pos: Position): Position | null {
  const step = ladder[pos.step];
  if (!step) return null;
  if (pos.dose + 1 < step.doses.length) return { step: pos.step, dose: pos.dose + 1 };
  if (pos.step + 1 < ladder.length) return { step: pos.step + 1, dose: 0 };
  return null;
}

/**
 * Going back a step lands on the highest dose of the previous step. On Step 1
 * there is no previous step, so it drops one dose instead (or stays put).
 */
export function backPosition(ladder: StepDef[], pos: Position): Position {
  if (pos.step > 0) {
    const prev = ladder[pos.step - 1]!;
    return { step: pos.step - 1, dose: Math.max(prev.doses.length - 1, 0) };
  }
  return { step: 0, dose: Math.max(pos.dose - 1, 0) };
}

export function moveType(from: Position, to: Position | null): MoveType {
  if (to === null) return 'finish';
  if (to.step > from.step) return 'step-up';
  if (to.step < from.step) return 'step-back';
  return to.dose > from.dose ? 'dose-up' : 'dose-down';
}

/** Keep a position valid after the ladder's doses are edited. */
export function clampPosition(ladder: StepDef[], pos: Position): Position {
  const step = Math.min(Math.max(pos.step, 0), ladder.length - 1);
  const doses = ladder[step]?.doses.length ?? 1;
  return { step, dose: Math.min(Math.max(pos.dose, 0), Math.max(doses - 1, 0)) };
}

// ---------------------------------------------------------------------------
// Counting days

function sortKey(e: EntryBase): string {
  return `${e.date}T${e.time}`;
}

export function sortEntries<T extends EntryBase>(entries: T[]): T[] {
  return [...entries].sort((a, b) => (sortKey(a) < sortKey(b) ? 1 : sortKey(a) > sortKey(b) ? -1 : 0));
}

/** The most recent move (step or dose change), if any. */
export function lastMove(entries: Entry[]): MoveEntry | undefined {
  return sortEntries(entries.filter((e): e is MoveEntry => e.kind === 'move'))[0];
}

/**
 * Days counted on the current dose: distinct dates since the last move on
 * which this exact dose was logged. Missed days simply don't count.
 */
export function daysOnDose(state: AppState): number {
  const label = doseLabel(state.ladder, state.position);
  const since = lastMove(state.entries)?.date ?? '0000-00-00';
  const dates = new Set(
    state.entries
      .filter((e): e is DoseEntry => e.kind === 'dose')
      .filter((e) => e.date >= since && e.step === state.position.step && e.doseLabel === label)
      .map((e) => e.date),
  );
  return dates.size;
}

/** Distinct dates with any dose logged on the current step since reaching it. */
export function daysOnStep(state: AppState): number {
  const moves = sortEntries(state.entries.filter((e): e is MoveEntry => e.kind === 'move'));
  const arrived = moves.find((m) => m.type !== 'dose-up' && m.type !== 'dose-down')?.date ?? '0000-00-00';
  const dates = new Set(
    state.entries
      .filter((e): e is DoseEntry => e.kind === 'dose')
      .filter((e) => e.date >= arrived && e.step === state.position.step)
      .map((e) => e.date),
  );
  return dates.size;
}

export function reactionsSinceLastMove(state: AppState): ReactionEntry[] {
  const since = lastMove(state.entries)?.date ?? '0000-00-00';
  return state.entries.filter((e): e is ReactionEntry => e.kind === 'reaction' && e.date >= since);
}

/** Gentle nudge: enough reaction-free days on this dose to talk about the next one. */
export function readyToTalk(state: AppState): boolean {
  if (state.finished || !state.profile) return false;
  return daysOnDose(state) >= state.profile.minDays && reactionsSinceLastMove(state).length === 0;
}

export function stepBacks(entries: Entry[]): number {
  return entries.filter((e) => e.kind === 'move' && e.type === 'step-back').length;
}

// ---------------------------------------------------------------------------
// Reactions

export const SYMPTOMS = [
  'Rash or hives',
  'Eczema flare',
  'Redness around mouth',
  'Itching',
  'Tummy pain or colic',
  'Vomiting',
  'Reflux or spit-up',
  'Diarrhoea',
  'Constipation',
  'Mucus or blood in nappy',
  'Unsettled sleep',
  'Irritable',
  'Runny or blocked nose',
  'Cough or wheeze',
  'Swelling of face or lips',
  'Other',
] as const;

/** Symptoms that always show the stop-and-call message. */
export const URGENT_SYMPTOMS = new Set<string>(['Cough or wheeze', 'Swelling of face or lips']);

export function isUrgent(symptoms: string[], severity: Severity): boolean {
  return severity === 'severe' || symptoms.some((s) => URGENT_SYMPTOMS.has(s));
}

// ---------------------------------------------------------------------------
// Backup

export function parseBackup(text: string): AppState {
  const data = JSON.parse(text) as Partial<AppState>;
  if (data.version !== 1 || !Array.isArray(data.ladder) || !Array.isArray(data.entries) || !data.position) {
    throw new Error("This file doesn't look like a Dairy Farm backup.");
  }
  return { ...initialState(), ...data } as AppState;
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
