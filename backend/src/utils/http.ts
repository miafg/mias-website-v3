import type { ApiErrorCode, ApiErrorResponse } from '../../../shared/apiTypes.js';
import { USER_FACING_ERROR_MESSAGES } from '../config/messages.js';

const HTTP_STATUS_BY_ERROR_CODE: Record<ApiErrorCode, number> = {
  'invalid-request': 400,
  'too-many-requests': 429,
  'not-configured': 503,
  'upstream-failed': 502,
  'could-not-read-recipe': 422,
};

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export function jsonResponse(body: unknown, cacheSeconds = 0): Response {
  const cacheControl =
    cacheSeconds > 0
      ? `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`
      : 'no-store';
  return Response.json(body, { headers: { 'Cache-Control': cacheControl } });
}

export function errorResponse(error: unknown): Response {
  const apiError =
    error instanceof ApiError
      ? error
      : new ApiError('upstream-failed', USER_FACING_ERROR_MESSAGES.unexpected);
  if (!(error instanceof ApiError)) console.error(error);

  const body: ApiErrorResponse = { error: { code: apiError.code, message: apiError.message } };
  return Response.json(body, {
    status: HTTP_STATUS_BY_ERROR_CODE[apiError.code],
    headers: { 'Cache-Control': 'no-store' },
  });
}

export function getClientIpAddress(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for') ?? '';
  return forwardedFor.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
}

export async function fetchWithTimeout(
  url: string,
  requestInit: RequestInit,
  timeoutMilliseconds: number,
): Promise<Response> {
  return fetch(url, { ...requestInit, signal: AbortSignal.timeout(timeoutMilliseconds) });
}
