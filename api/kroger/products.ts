import { handleKrogerProductsRequest } from '../../backend/src/handlers/kroger';

export function GET(request: Request): Promise<Response> {
  return handleKrogerProductsRequest(request);
}
