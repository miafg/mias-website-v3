import type { KrogerProduct } from '../../../shared/apiTypes';
import type { UnitName } from '../../../shared/units';

export interface IngredientRowInput {
  name: string;
  amount: string;
  unit: UnitName;
  estimatedGrams: string;
  packageSize: string;
  packageUnit: UnitName;
  packagePrice: string;
  groceryProductSearchTerm: string;
  preferredBrand: string;
}

export type KrogerLookupStatus = 'not-searched' | 'searching' | 'found' | 'no-match' | 'failed';

export interface KrogerLookupState {
  krogerLookupStatus: KrogerLookupStatus;
  krogerProducts: KrogerProduct[];
  selectedKrogerProductId: string | null;
  isPriceEnteredByUser: boolean;
}

export interface IngredientRow extends IngredientRowInput, KrogerLookupState {
  id: string;
  gramsPerMillilitreOrItem: number | null;
}

export interface SelectedKrogerStore {
  zipCode: string;
  locationId: string;
  storeName: string;
}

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
  batchProfit: number;
  unpricedIngredientCount: number;
}
