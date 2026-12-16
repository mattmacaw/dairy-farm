import { describe, expect, it } from 'vitest';
import { RECIPES } from './recipes';
import { DEFAULT_LADDER } from './ladder';

describe('recipe collection', () => {
  it('has unique ids', () => {
    const ids = RECIPES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has at least one recipe for every step', () => {
    DEFAULT_LADDER.forEach((_, i) => expect(RECIPES.some((r) => r.step === i)).toBe(true));
  });

  it('only uses official recipes for steps 1–3, where the recipe sets the dose', () => {
    for (const r of RECIPES.filter((r) => r.step <= 2)) expect(r.source, r.id).toBeDefined();
  });

  it('every recipe says what a portion counts as', () => {
    for (const r of RECIPES) {
      expect(r.dose, r.id).not.toBe('');
      expect(r.ingredients.length, r.id).toBeGreaterThan(0);
      expect(r.method.length, r.id).toBeGreaterThan(0);
    }
  });
});
