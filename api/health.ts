// Vercel entry point: GET /api/health. Logic lives in backend/.
import { handleHealthRequest } from '../backend/src/handlers/health';

export function GET(): Response {
  return handleHealthRequest();
}
