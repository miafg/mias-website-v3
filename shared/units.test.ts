import { describe, expect, it } from 'vitest';
import { normalizeUnitName } from './units.js';

describe('normalizeUnitName', () => {
  it.each([
    ['tablespoons', 'tbsp'],
    ['Tbsp', 'tbsp'],
    ['T', 'tbsp'],
    ['t', 'tsp'],
    ['teaspoon', 'tsp'],
    ['cups', 'cup'],
    ['fluid ounces', 'fl oz'],
    ['lbs', 'lb'],
    ['oz.', 'oz'],
    ['large', 'each'],
    ['ct', 'each'],
    ['dozen', 'dozen'],
  ])('maps "%s" to %s', (rawUnit, expectedUnit) => {
    expect(normalizeUnitName(rawUnit)).toBe(expectedUnit);
  });

  it('returns null for unknown or empty units', () => {
    expect(normalizeUnitName('handful')).toBeNull();
    expect(normalizeUnitName('')).toBeNull();
    expect(normalizeUnitName(undefined)).toBeNull();
  });
});
