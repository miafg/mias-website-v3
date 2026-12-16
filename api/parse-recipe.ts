import { handleParseRecipeRequest } from '../backend/src/handlers/parseRecipe.js';

export function POST(request: Request): Promise<Response> {
  return handleParseRecipeRequest(request);
}
