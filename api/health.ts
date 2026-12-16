import { handleHealthRequest } from '../backend/src/handlers/health';

export function GET(): Response {
  return handleHealthRequest();
}
