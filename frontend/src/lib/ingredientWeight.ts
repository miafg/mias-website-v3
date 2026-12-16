import { UNIT_DEFINITIONS, type UnitName } from '../../../shared/units';
import type { IngredientRow, IngredientRowInput } from '../types/calculator';
import { parsePositiveNumber } from './numberInput';

const AMOUNT_DECIMAL_PLACES = 2;

export function isWeightNeededToCompare(recipeUnit: UnitName, packageUnit: UnitName): boolean {
  return (
    UNIT_DEFINITIONS[recipeUnit].family !== 'mass' &&
    UNIT_DEFINITIONS[packageUnit].family === 'mass'
  );
}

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
    const previousAmount = parsePositiveNumber(ingredient.amount);
    const staysInSameFamily =
      UNIT_DEFINITIONS[ingredient.unit].family === UNIT_DEFINITIONS[changes.unit].family;
    if (previousAmount && staysInSameFamily) {
      updatedIngredient.amount = formatAmount(
        (previousAmount * UNIT_DEFINITIONS[ingredient.unit].amountInBaseUnit) /
          UNIT_DEFINITIONS[changes.unit].amountInBaseUnit,
      );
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
