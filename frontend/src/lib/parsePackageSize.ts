import { UNIT_DEFINITIONS, normalizeUnitName, type UnitName } from '../../../shared/units';

export interface PackageSize {
  size: number;
  unit: UnitName;
}

const SIZE_AND_UNIT_PATTERN =
  /(\d+(?:\.\d+)?|\d+\/\d+|\.\d+)\s*(fl\.?\s?oz|fluid ounces?|oz|ounces?|lbs?|pounds?|gal(?:lons?)?|qt|quarts?|pt|pints?|ml|l|liters?|g|grams?|kg|ct|count|each|ea|dozen|doz)\b/gi;

function parseNumberOrFraction(text: string): number {
  if (text.includes('/')) {
    const [numerator, denominator] = text.split('/').map(Number);
    return (numerator ?? 0) / (denominator || 1);
  }
  return Number(text);
}

export function parsePackageSize(
  packageSizeText: string | null | undefined,
  shouldPreferCount = false,
): PackageSize | null {
  if (!packageSizeText) return null;

  const matches = [...packageSizeText.matchAll(SIZE_AND_UNIT_PATTERN)]
    .map((match) => ({
      size: parseNumberOrFraction(match[1] ?? ''),
      unit: normalizeUnitName((match[2] ?? '').replace(/\s+/g, ' ').replace('fl.', 'fl')),
    }))
    .filter((match): match is PackageSize => match.unit !== null && match.size > 0);

  const [firstMatch, secondMatch] = matches;
  if (!firstMatch) return null;

  const countMatch = matches.find((match) => UNIT_DEFINITIONS[match.unit].family === 'count');
  if (shouldPreferCount && countMatch) return countMatch;

  const isMultipackOfMeasuredItems =
    UNIT_DEFINITIONS[firstMatch.unit].family === 'count' &&
    secondMatch !== undefined &&
    UNIT_DEFINITIONS[secondMatch.unit].family !== 'count';

  if (isMultipackOfMeasuredItems) {
    return { size: firstMatch.size * secondMatch.size, unit: secondMatch.unit };
  }
  return firstMatch;
}
