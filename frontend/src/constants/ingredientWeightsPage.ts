import type { IngredientWeightCategory } from '../../../shared/ingredientWeightTypes';

export const INGREDIENT_WEIGHTS_PAGE = {
  heading: 'Baking ingredient weights',
  description:
    'How much a cup, tablespoon or teaspoon of common baking ingredients weighs. These are the same numbers the recipe cost calculator uses to price cups against packages sold by weight.',
  searchLabel: 'Find an ingredient',
  searchPlaceholder: 'e.g. brown sugar',
  noResultsMessage: 'No ingredients match that search.',
  loadFailedMessage: "Couldn't load the chart. Please refresh the page.",
  measuringNote:
    'Brown sugar is measured packed. Weights are averages, so for the most consistent results, weigh with a kitchen scale.',
} as const;

export const INGREDIENT_WEIGHT_CATEGORY_ORDER: readonly IngredientWeightCategory[] = [
  'Flours & starches',
  'Sugars & syrups',
  'Dairy & eggs',
  'Fats & oils',
  'Leaveners, salt & flavorings',
  'Mix-ins',
  'Liquids',
];
