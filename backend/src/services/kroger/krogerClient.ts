import {
  KROGER_API_BASE_URL,
  KROGER_PRODUCT_SCOPE,
  KROGER_REQUEST_TIMEOUT_MILLISECONDS,
  KROGER_TOKEN_REFRESH_MARGIN_SECONDS,
  KROGER_TOKEN_URL,
} from '../../config/constants.js';
import { getKrogerCredentials, isKrogerConfigured } from '../../config/env.js';
import { USER_FACING_ERROR_MESSAGES } from '../../config/messages.js';
import { ApiError, fetchWithTimeout } from '../../utils/http.js';

interface CachedAccessToken {
  accessToken: string;
  expiresAtMilliseconds: number;
}

let cachedAccessToken: CachedAccessToken | null = null;

async function requestAccessToken(): Promise<CachedAccessToken> {
  const { clientId, clientSecret } = getKrogerCredentials();
  const basicCredentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const tokenResponse = await fetchWithTimeout(
    KROGER_TOKEN_URL,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicCredentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ grant_type: 'client_credentials', scope: KROGER_PRODUCT_SCOPE }),
    },
    KROGER_REQUEST_TIMEOUT_MILLISECONDS,
  );

  if (!tokenResponse.ok) {
    console.error('Kroger token request failed', tokenResponse.status, await tokenResponse.text());
    throw new ApiError('upstream-failed', USER_FACING_ERROR_MESSAGES.krogerUnavailable);
  }

  const tokenBody = (await tokenResponse.json()) as { access_token: string; expires_in: number };
  return {
    accessToken: tokenBody.access_token,
    expiresAtMilliseconds:
      Date.now() + (tokenBody.expires_in - KROGER_TOKEN_REFRESH_MARGIN_SECONDS) * 1000,
  };
}

async function getAccessToken(): Promise<string> {
  if (!cachedAccessToken || cachedAccessToken.expiresAtMilliseconds <= Date.now()) {
    cachedAccessToken = await requestAccessToken();
  }
  return cachedAccessToken.accessToken;
}

export async function fetchFromKroger<ResponseBody>(
  path: string,
  queryParameters: Record<string, string | number>,
): Promise<ResponseBody> {
  if (!isKrogerConfigured()) {
    throw new ApiError('not-configured', USER_FACING_ERROR_MESSAGES.krogerNotConfigured);
  }

  const requestUrl = new URL(`${KROGER_API_BASE_URL}${path}`);
  for (const [parameterName, parameterValue] of Object.entries(queryParameters)) {
    requestUrl.searchParams.set(parameterName, String(parameterValue));
  }

  const krogerResponse = await fetchWithTimeout(
    requestUrl.toString(),
    {
      headers: { Authorization: `Bearer ${await getAccessToken()}`, Accept: 'application/json' },
    },
    KROGER_REQUEST_TIMEOUT_MILLISECONDS,
  );

  if (krogerResponse.status === 401) cachedAccessToken = null;
  if (!krogerResponse.ok) {
    console.error(
      'Kroger request failed',
      path,
      krogerResponse.status,
      await krogerResponse.text(),
    );
    throw new ApiError('upstream-failed', USER_FACING_ERROR_MESSAGES.krogerUnavailable);
  }
  return (await krogerResponse.json()) as ResponseBody;
}

export function clearKrogerTokenForTests(): void {
  cachedAccessToken = null;
}
