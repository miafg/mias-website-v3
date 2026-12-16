import type { IngredientRow } from '../types/calculator';

export const EXAMPLE_RECIPE_NAME = 'Cardamom buns';

export const EXAMPLE_RECIPE_TEXT = `For the Tangzhong:
5 tablespoons water
5 tablespoons whole milk
3 tablespoons all-purpose flour

For the Dough:
6 tablespoons melted unsalted butter, cooled
½ cup whole milk, slightly warm
2 teaspoons instant yeast
2 teaspoons cardamom seeds, crushed
1 teaspoon salt
¼ cup granulated sugar
3 cups + 2 tablespoons all-purpose flour
1 large egg
All of the tangzhong, cooled

For the Filling:
8 tablespoons soft unsalted butter
1 teaspoon all-purpose flour
Pinch of salt
¼ cup packed light brown sugar
2 teaspoons cardamom seeds, crushed

For the Syrup and Cardamom Sugar:
3 tablespoons light corn syrup
1 tablespoon water
3 tablespoons granulated sugar
1 teaspoon cardamom seeds`;

export const EXAMPLE_RECIPE_INGREDIENTS: readonly Omit<IngredientRow, 'id'>[] = [
  {
    name: 'All-purpose flour',
    amount: '3.33',
    unit: 'cup',
    estimatedGrams: '400',
    packageSize: '5',
    packageUnit: 'lb',
    packagePrice: '',
  },
  {
    name: 'Unsalted butter',
    amount: '14',
    unit: 'tbsp',
    estimatedGrams: '198',
    packageSize: '1',
    packageUnit: 'lb',
    packagePrice: '',
  },
  {
    name: 'Whole milk',
    amount: '13',
    unit: 'tbsp',
    estimatedGrams: '',
    packageSize: '1',
    packageUnit: 'gal',
    packagePrice: '',
  },
  {
    name: 'Large egg',
    amount: '1',
    unit: 'each',
    estimatedGrams: '',
    packageSize: '12',
    packageUnit: 'each',
    packagePrice: '',
  },
  {
    name: 'Granulated sugar',
    amount: '7',
    unit: 'tbsp',
    estimatedGrams: '88',
    packageSize: '4',
    packageUnit: 'lb',
    packagePrice: '',
  },
  {
    name: 'Light brown sugar',
    amount: '0.25',
    unit: 'cup',
    estimatedGrams: '53',
    packageSize: '2',
    packageUnit: 'lb',
    packagePrice: '',
  },
  {
    name: 'Instant yeast',
    amount: '2',
    unit: 'tsp',
    estimatedGrams: '6',
    packageSize: '4',
    packageUnit: 'oz',
    packagePrice: '',
  },
  {
    name: 'Salt',
    amount: '1',
    unit: 'tsp',
    estimatedGrams: '6',
    packageSize: '26',
    packageUnit: 'oz',
    packagePrice: '',
  },
  {
    name: 'Cardamom seeds',
    amount: '5',
    unit: 'tsp',
    estimatedGrams: '10',
    packageSize: '2',
    packageUnit: 'oz',
    packagePrice: '',
  },
  {
    name: 'Light corn syrup',
    amount: '3',
    unit: 'tbsp',
    estimatedGrams: '',
    packageSize: '16',
    packageUnit: 'fl oz',
    packagePrice: '',
  },
];
