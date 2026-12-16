import { handleHealthRequest } from '../backend/src/handlers/health.js';

export function GET(): Response {
  return handleHealthRequest();
}
