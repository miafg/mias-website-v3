import type { UnitName } from '../../../shared/units';

export interface IngredientRow {
  id: string;
  name: string;
  amount: string;
  unit: UnitName;
  estimatedGrams: string;
  gramsPerMillilitreOrItem: number | null;
  packageSize: string;
  packageUnit: UnitName;
  packagePrice: string;
}

export type IngredientRowInput = Omit<IngredientRow, 'id' | 'gramsPerMillilitreOrItem'>;

export type OverheadMode = 'flat' | 'percent';

export interface BatchSettings {
  itemsPerBatch: string;
  laborHours: string;
  hourlyRate: string;
  overheadMode: OverheadMode;
  overheadValue: string;
  markupPercent: number;
}

export type IngredientCostProblem =
  | 'missing-amount'
  | 'missing-package-size'
  | 'missing-price'
  | 'needs-weight-estimate'
  | 'incompatible-units';

export type IngredientCost =
  { status: 'priced'; cost: number } | { status: 'unpriced'; problem: IngredientCostProblem };

export interface BatchTotals {
  ingredientsCost: number;
  laborCost: number;
  overheadCost: number;
  batchTotal: number;
  breakEvenPerItem: number | null;
  sellPricePerItem: number | null;
  profitPerItem: number | null;
  unpricedIngredientCount: number;
}
