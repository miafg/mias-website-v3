import type { UnitName } from './units.js';

export type IngredientWeightCategory =
  | 'Flours & starches'
  | 'Sugars & syrups'
  | 'Dairy & eggs'
  | 'Fats & oils'
  | 'Leaveners, salt & flavorings'
  | 'Mix-ins'
  | 'Liquids';

export interface IngredientWeightReference {
  ingredient: string;
  category: IngredientWeightCategory;
  referenceAmount: number;
  referenceUnit: UnitName;
  referenceGrams: number;
  referenceGramsLabel?: string;
  matchPhrases: readonly string[];
  excludePhrases?: readonly string[];
}

export interface IngredientWeightsResponse {
  source: { name: string; url: string };
  ingredientWeights: IngredientWeightReference[];
}
