import { describe, expect, it } from 'vitest';
import {
  type AppState,
  type DoseEntry,
  DEFAULT_LADDER,
  backPosition,
  clampPosition,
  daysOnDose,
  daysOnStep,
  initialState,
  isUrgent,
  moveType,
  nextPosition,
  parseBackup,
  readyToTalk,
} from './ladder';
import { completeSetup, move, saveEntry } from './actions';

const L = DEFAULT_LADDER;
const profile = { name: 'Test', minDays: 3, dietitianName: '', dietitianPhone: '' };

function dose(state: AppState, date: string, overrides: Partial<DoseEntry> = {}): AppState {
  return saveEntry(state, {
    id: `${date}-${Math.random()}`,
    kind: 'dose',
    date,
    time: '09:00',
    step: state.position.step,
    doseLabel: L[state.position.step]!.doses[state.position.dose]!,
    source: 'homemade',
    ...overrides,
  });
}

/** Start a ladder with the start move dated in the past so tests control dates. */
function started(): AppState {
  const s = completeSetup(initialState(), profile);
  return { ...s, entries: s.entries.map((e) => ({ ...e, date: '2026-01-01' })) };
}

describe('moving on the ladder', () => {
  it('goes to the next dose, then the next step, then finishes', () => {
    expect(nextPosition(L, { step: 0, dose: 0 })).toEqual({ step: 0, dose: 1 });
    expect(nextPosition(L, { step: 0, dose: 4 })).toEqual({ step: 1, dose: 0 });
    expect(nextPosition(L, { step: 5, dose: 2 })).toBeNull();
  });

  it('going back lands on the highest dose of the previous step', () => {
    expect(backPosition(L, { step: 2, dose: 0 })).toEqual({ step: 1, dose: 2 });
    expect(backPosition(L, { step: 1, dose: 1 })).toEqual({ step: 0, dose: 4 });
  });

  it('going back on Step 1 drops a dose and never goes below the first', () => {
    expect(backPosition(L, { step: 0, dose: 2 })).toEqual({ step: 0, dose: 1 });
    expect(backPosition(L, { step: 0, dose: 0 })).toEqual({ step: 0, dose: 0 });
  });

  it('names the kind of move', () => {
    expect(moveType({ step: 0, dose: 0 }, { step: 0, dose: 1 })).toBe('dose-up');
    expect(moveType({ step: 0, dose: 4 }, { step: 1, dose: 0 })).toBe('step-up');
    expect(moveType({ step: 2, dose: 0 }, { step: 1, dose: 2 })).toBe('step-back');
    expect(moveType({ step: 5, dose: 2 }, null)).toBe('finish');
  });

  it('keeps the position valid when doses are removed', () => {
    const ladder = structuredClone(L);
    ladder[0]!.doses = ['1 biscuit', '3 biscuits'];
    expect(clampPosition(ladder, { step: 0, dose: 4 })).toEqual({ step: 0, dose: 1 });
  });

  it('move() updates position and records the history', () => {
    let s = started();
    s = move(s, { step: 0, dose: 1 });
    expect(s.position).toEqual({ step: 0, dose: 1 });
    expect(s.entries.at(-1)).toMatchObject({ kind: 'move', type: 'dose-up' });
    s = move(s, null);
    expect(s.finished).toBe(true);
  });
});

describe('counting days', () => {
  it('counts distinct days on the current dose; missed days do not reset', () => {
    let s = started();
    s = dose(s, '2026-01-02');
    s = dose(s, '2026-01-02'); // same day twice counts once
    s = dose(s, '2026-01-05'); // gap is fine
    expect(daysOnDose(s)).toBe(2);
  });

  it('starts counting again after moving to a new dose', () => {
    let s = started();
    s = dose(s, '2026-01-02');
    s = dose(s, '2026-01-03');
    s = move(s, { step: 0, dose: 1 });
    expect(daysOnDose(s)).toBe(0);
  });

  it('days on step keeps counting across dose changes within the step', () => {
    let s = started();
    s = dose(s, '2026-01-02');
    s = { ...s, position: { step: 0, dose: 1 } }; // dose change without a step change
    s = dose(s, '2026-01-03');
    expect(daysOnStep(s)).toBe(2);
  });

  it('nudges after the minimum reaction-free days', () => {
    let s = started();
    s = dose(s, '2026-01-02');
    s = dose(s, '2026-01-03');
    expect(readyToTalk(s)).toBe(false);
    s = dose(s, '2026-01-04');
    expect(readyToTalk(s)).toBe(true);
    s = saveEntry(s, {
      id: 'r1', kind: 'reaction', date: '2026-01-04', time: '18:00', symptoms: ['Eczema flare'], severity: 'mild',
    });
    expect(readyToTalk(s)).toBe(false);
  });
});

describe('reactions and backups', () => {
  it('flags severe or breathing-related reactions as urgent', () => {
    expect(isUrgent(['Rash or hives'], 'mild')).toBe(false);
    expect(isUrgent(['Rash or hives'], 'severe')).toBe(true);
    expect(isUrgent(['Cough or wheeze'], 'mild')).toBe(true);
  });

  it('round-trips a backup and rejects other files', () => {
    const s = started();
    expect(parseBackup(JSON.stringify(s))).toEqual(s);
    expect(() => parseBackup('{"hello":1}')).toThrow();
  });
});
