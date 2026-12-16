import { handleParseRecipeRequest } from '../backend/src/handlers/parseRecipe';

export function POST(request: Request): Promise<Response> {
  return handleParseRecipeRequest(request);
}
