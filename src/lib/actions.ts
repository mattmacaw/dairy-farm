// State transitions. Each returns a new AppState; the React store applies them
// and saves the result. Kept pure so they can be tested.

import {
  type AppState,
  type DoseEntry,
  type Entry,
  type MoveEntry,
  type Position,
  type Profile,
  type ReactionEntry,
  type StepDef,
  clampPosition,
  moveType,
  newId,
} from './ladder';
import { nowTime, today } from './dates';

export function completeSetup(state: AppState, profile: Profile): AppState {
  const start: MoveEntry = {
    id: newId(),
    kind: 'move',
    type: 'start',
    date: today(),
    time: nowTime(),
    from: null,
    to: { step: 0, dose: 0 },
  };
  return { ...state, profile, position: { step: 0, dose: 0 }, finished: false, entries: [start] };
}

export function saveEntry(state: AppState, entry: DoseEntry | ReactionEntry): AppState {
  const exists = state.entries.some((e) => e.id === entry.id);
  const entries: Entry[] = exists
    ? state.entries.map((e) => (e.id === entry.id ? entry : e))
    : [...state.entries, entry];
  return { ...state, entries };
}

export function deleteEntry(state: AppState, id: string): AppState {
  return { ...state, entries: state.entries.filter((e) => e.id !== id) };
}

/** Move to a new position (or to the top of the ladder when `to` is null). */
export function move(state: AppState, to: Position | null, note?: string): AppState {
  const from = state.finished ? null : state.position;
  const entry: MoveEntry = {
    id: newId(),
    kind: 'move',
    type: from ? moveType(from, to) : 'step-back',
    date: today(),
    time: nowTime(),
    from,
    to,
    ...(note ? { note } : {}),
  };
  return {
    ...state,
    position: to ?? state.position,
    finished: to === null,
    entries: [...state.entries, entry],
  };
}

export function updateProfile(state: AppState, profile: Profile): AppState {
  return { ...state, profile };
}

export function updateLadder(state: AppState, ladder: StepDef[]): AppState {
  return { ...state, ladder, position: clampPosition(ladder, state.position) };
}

export function setProducts(state: AppState, step: number, products: string[]): AppState {
  return { ...state, products: { ...state.products, [step]: products } };
}
