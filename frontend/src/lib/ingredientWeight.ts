import { UNIT_DEFINITIONS, type UnitName } from '../../../shared/units';
import type { IngredientRow, IngredientRowInput } from '../types/calculator';
import { parsePositiveNumber } from './numberInput';

const AMOUNT_DECIMAL_PLACES = 2;

function formatAmount(amount: number): string {
  return String(Number(amount.toFixed(AMOUNT_DECIMAL_PLACES)));
}

function getAmountInBaseUnits(ingredient: Pick<IngredientRow, 'amount' | 'unit'>): number | null {
  const amount = parsePositiveNumber(ingredient.amount);
  return amount ? amount * UNIT_DEFINITIONS[ingredient.unit].amountInBaseUnit : null;
}

function deriveGramsPerMillilitreOrItem(
  ingredient: Pick<IngredientRow, 'amount' | 'unit' | 'estimatedGrams'>,
): number | null {
  if (UNIT_DEFINITIONS[ingredient.unit].family === 'mass') return null;
  const amountInBaseUnits = getAmountInBaseUnits(ingredient);
  const estimatedGrams = parsePositiveNumber(ingredient.estimatedGrams);
  return amountInBaseUnits && estimatedGrams ? estimatedGrams / amountInBaseUnits : null;
}

function convertAmountToUnit(ingredient: IngredientRow, newUnit: UnitName): number | null {
  const previousAmount = parsePositiveNumber(ingredient.amount);
  if (!previousAmount) return null;

  const previousUnitDefinition = UNIT_DEFINITIONS[ingredient.unit];
  const newUnitDefinition = UNIT_DEFINITIONS[newUnit];
  const amountInPreviousBaseUnits = previousAmount * previousUnitDefinition.amountInBaseUnit;

  if (previousUnitDefinition.family === newUnitDefinition.family) {
    return amountInPreviousBaseUnits / newUnitDefinition.amountInBaseUnit;
  }

  const gramsPerMillilitreOrItem = ingredient.gramsPerMillilitreOrItem;
  if (!gramsPerMillilitreOrItem) return null;
  if (newUnitDefinition.family === 'mass') {
    return (
      (amountInPreviousBaseUnits * gramsPerMillilitreOrItem) / newUnitDefinition.amountInBaseUnit
    );
  }
  if (previousUnitDefinition.family === 'mass') {
    return (
      amountInPreviousBaseUnits / gramsPerMillilitreOrItem / newUnitDefinition.amountInBaseUnit
    );
  }
  return null;
}

export function createIngredientRow(ingredientInput: IngredientRowInput): IngredientRow {
  return {
    ...ingredientInput,
    id: crypto.randomUUID(),
    gramsPerMillilitreOrItem: deriveGramsPerMillilitreOrItem(ingredientInput),
    krogerLookupStatus: 'not-searched',
    krogerProducts: [],
    selectedKrogerProductId: null,
    isPriceEnteredByUser: false,
  };
}

export function applyIngredientChanges(
  ingredient: IngredientRow,
  changes: Partial<IngredientRowInput>,
): IngredientRow {
  const updatedIngredient: IngredientRow = { ...ingredient, ...changes };
  if (changes.packagePrice !== undefined) updatedIngredient.isPriceEnteredByUser = true;
  if (changes.name !== undefined) {
    updatedIngredient.groceryProductSearchTerm = changes.name;
    updatedIngredient.krogerLookupStatus = 'not-searched';
  }
  const gramsPerMillilitreOrItem = ingredient.gramsPerMillilitreOrItem;
  const isUnitChange = changes.unit !== undefined && changes.unit !== ingredient.unit;

  if (isUnitChange && changes.unit) {
    const convertedAmount = convertAmountToUnit(ingredient, changes.unit);
    if (convertedAmount !== null) {
      updatedIngredient.amount = formatAmount(convertedAmount);
      return updatedIngredient;
    }
  }

  if (changes.estimatedGrams !== undefined) {
    const typedGrams = parsePositiveNumber(changes.estimatedGrams);
    if (gramsPerMillilitreOrItem && typedGrams) {
      updatedIngredient.amount = formatAmount(
        typedGrams /
          gramsPerMillilitreOrItem /
          UNIT_DEFINITIONS[updatedIngredient.unit].amountInBaseUnit,
      );
    } else {
      updatedIngredient.gramsPerMillilitreOrItem =
        deriveGramsPerMillilitreOrItem(updatedIngredient);
    }
    return updatedIngredient;
  }

  if (changes.amount !== undefined || isUnitChange) {
    const amountInBaseUnits = getAmountInBaseUnits(updatedIngredient);
    const isMeasuredByWeight = UNIT_DEFINITIONS[updatedIngredient.unit].family === 'mass';
    if (gramsPerMillilitreOrItem && amountInBaseUnits && !isMeasuredByWeight) {
      updatedIngredient.estimatedGrams = String(
        Math.round(amountInBaseUnits * gramsPerMillilitreOrItem),
      );
    } else if (!gramsPerMillilitreOrItem) {
      updatedIngredient.gramsPerMillilitreOrItem =
        deriveGramsPerMillilitreOrItem(updatedIngredient);
    }
  }

  return updatedIngredient;
}
