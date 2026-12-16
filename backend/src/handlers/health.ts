import type { HealthResponse } from '../../../shared/types';
import { getConfiguredAiProvider, isKrogerConfigured } from '../config/env';

export function buildHealthReport(
  environment: Record<string, string | undefined> = process.env,
): HealthResponse {
  return {
    ok: true,
    aiProvider: getConfiguredAiProvider(environment),
    krogerConfigured: isKrogerConfigured(environment),
    checkedAt: new Date().toISOString(),
  };
}

export function handleHealthRequest(): Response {
  return Response.json(buildHealthReport(), { headers: { 'Cache-Control': 'no-store' } });
}
