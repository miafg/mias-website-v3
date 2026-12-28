import type { BatchSettings, IngredientCostProblem, IngredientRowInput } from '../types/calculator';

export const CALCULATOR_INTRO = {
  heading: 'What does your recipe really cost?',
  description:
    'A tool for home bakers and small makers. Paste a recipe, pull ingredient prices, add your time and overhead, and see what to charge per item.',
} as const;

export const DEFAULT_BATCH_SETTINGS: BatchSettings = {
  itemsPerBatch: '',
  laborHours: '',
  hourlyRate: '',
  overheadMode: 'flat',
  overheadValue: '',
  markupPercent: 50,
};

export const MARKUP_SLIDER = { minimum: 0, maximum: 200, step: 5 } as const;

export const MARKUP_TYPED_MAXIMUM = 1000;

export const MINIMUM_PRODUCT_SEARCH_TERM_LENGTH = 2;

export const STORE_ZIP_CODE_INPUT_ID = 'zip-code';

export const INGREDIENT_TABLE_HEADING_ID = 'step-3-heading';

export const STORE_REMINDER_MESSAGE = 'Pick a store above to pull prices.';

export const EMPTY_INGREDIENT_ROW: IngredientRowInput = {
  name: '',
  amount: '',
  unit: 'cup',
  estimatedGrams: '',
  packageSize: '',
  packageUnit: 'lb',
  packagePrice: '',
  groceryProductSearchTerm: '',
  preferredBrand: '',
};

export const INGREDIENT_COST_PROBLEM_LABELS: Record<IngredientCostProblem, string> = {
  'missing-amount': 'Info needed',
  'missing-package-size': 'Info needed',
  'missing-price': 'Info needed',
  'needs-weight-estimate': 'Info needed',
  'incompatible-units': 'Check units',
};

export type IngredientRowField =
  'amount' | 'amountUnit' | 'packageSize' | 'packageUnit' | 'packagePrice';

export const NUMBER_FIELDS_NEEDED_FOR_COST = ['amount', 'packageSize', 'packagePrice'] as const;

export const FIELDS_NEEDING_INFO_BY_PROBLEM: Record<IngredientCostProblem, IngredientRowField[]> = {
  'missing-amount': ['amount'],
  'missing-package-size': ['packageSize'],
  'missing-price': ['packagePrice'],
  'needs-weight-estimate': ['amountUnit'],
  'incompatible-units': ['amountUnit', 'packageUnit'],
};

export const INGREDIENT_COST_PROBLEM_DESCRIPTIONS: Record<IngredientCostProblem, string> = {
  'missing-amount': 'Add the amount used',
  'missing-package-size': 'Add the package size',
  'missing-price': 'Add a price',
  'needs-weight-estimate': 'Change the amount to a weight (g or oz) to compare with this package',
  'incompatible-units': "These units can't be compared. Change the package unit.",
};

export interface FrequentlyAskedQuestion {
  question: string;
  answer: string;
}

export const FREQUENTLY_ASKED_QUESTIONS: readonly FrequentlyAskedQuestion[] = [
  {
    question: 'Where do the prices come from?',
    answer:
      "Kroger's public product data for the store you choose. For each ingredient we pick the brand your recipe names, or else the option that makes your recipe cheapest. You can switch products anytime, and sale prices show the regular price too.",
  },
  {
    question: 'What if I paid a different price?',
    answer:
      'Type your price over the one shown. Your number is used for every calculation, and you can switch back at any time.',
  },
  {
    question: 'Do you save my recipe?',
    answer:
      'No. Your recipe stays in this browser tab while you use the page. Only your chosen store is remembered on this device.',
  },
];
