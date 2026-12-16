// Vercel entry point: GET /api/health. Logic lives in backend/.
import { handleHealth } from '../backend/src/handlers/health';

export function GET(): Response {
  return handleHealth();
}
