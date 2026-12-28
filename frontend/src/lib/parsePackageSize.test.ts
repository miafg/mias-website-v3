import { describe, expect, it } from 'vitest';
import { parsePackageSize } from './parsePackageSize';

describe('parsePackageSize', () => {
  it.each([
    ['5 lb', { size: 5, unit: 'lb' }],
    ['5 lb bag', { size: 5, unit: 'lb' }],
    ['16 fl oz', { size: 16, unit: 'fl oz' }],
    ['1 gal', { size: 1, unit: 'gal' }],
    ['1/2 gal', { size: 0.5, unit: 'gal' }],
    ['12 ct', { size: 12, unit: 'each' }],
    ['26 oz', { size: 26, unit: 'oz' }],
    ['32 Ounces', { size: 32, unit: 'oz' }],
    ['3 ct / 0.25 oz', { size: 0.75, unit: 'oz' }],
  ])('parses "%s"', (packageSizeText, expectedPackageSize) => {
    const parsedPackageSize = parsePackageSize(packageSizeText);
    expect(parsedPackageSize?.unit).toBe(expectedPackageSize.unit);
    expect(parsedPackageSize?.size).toBeCloseTo(expectedPackageSize.size);
  });

  it('uses the count when the recipe counts the ingredient', () => {
    expect(parsePackageSize('18 ct / 36 oz', true)).toEqual({ size: 18, unit: 'each' });
    expect(parsePackageSize('5 lb', true)).toEqual({ size: 5, unit: 'lb' });
  });

  it('returns null when there is no size', () => {
    expect(parsePackageSize('Family pack')).toBeNull();
    expect(parsePackageSize('')).toBeNull();
    expect(parsePackageSize(null)).toBeNull();
  });
});
