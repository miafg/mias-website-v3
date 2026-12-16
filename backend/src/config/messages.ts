export const USER_FACING_ERROR_MESSAGES = {
  recipeReaderUnavailable: "Couldn't reach the recipe reader. Please try again.",
  recipeUnreadable: "Couldn't read that recipe. Try pasting just the ingredients.",
  recipeReaderNotConfigured: 'Recipe reading is not set up yet.',
  recipeMissing: 'Paste a recipe first.',
  recipeTooLong: 'That recipe is too long. Try pasting just the ingredients.',
  krogerNotConfigured: 'Kroger prices are not set up yet.',
  krogerUnavailable: "Couldn't reach Kroger. Please try again.",
  invalidZipCode: 'Enter a 5-digit ZIP code.',
  invalidStore: 'Choose a store first.',
  invalidSearchTerm: 'Enter an ingredient to search for.',
  tooManyRequests: "You've made a lot of requests. Please wait a bit and try again.",
  unexpected: 'Something went wrong. Please try again.',
} as const;
