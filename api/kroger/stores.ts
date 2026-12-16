import { handleKrogerStoresRequest } from '../../backend/src/handlers/kroger.js';

export function GET(request: Request): Promise<Response> {
  return handleKrogerStoresRequest(request);
}
