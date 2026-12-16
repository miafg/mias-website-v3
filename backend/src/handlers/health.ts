import type { HealthResponse } from '../../../shared/types';
import { getConfiguredAiProvider, isKrogerConfigured } from '../config/env';

/** Reports which services are configured — never the secret values themselves. */
export function buildHealthReport(
  environment: Record<string, string | undefined> = process.env,
): HealthResponse {
  return {
    ok: true,
    aiProvider: getConfiguredAiProvider(environment),
    krogerConfigured: isKrogerConfigured(environment),
    time: new Date().toISOString(),
  };
}

export function handleHealthRequest(): Response {
  return Response.json(buildHealthReport(), { headers: { 'Cache-Control': 'no-store' } });
}
