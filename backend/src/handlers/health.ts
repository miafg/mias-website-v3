import type { HealthResponse } from '../../../shared/types';
import { getAiProvider, isKrogerConfigured } from '../config/env';

/** Reports which services are configured — never the secret values themselves. */
export function getHealth(env: Record<string, string | undefined> = process.env): HealthResponse {
  return {
    ok: true,
    aiProvider: getAiProvider(env),
    krogerConfigured: isKrogerConfigured(env),
    time: new Date().toISOString(),
  };
}

export function handleHealth(): Response {
  return Response.json(getHealth(), { headers: { 'Cache-Control': 'no-store' } });
}
