import { USER_FACING_ERROR_MESSAGES } from '../config/messages.js';
import { ApiError } from '../utils/http.js';

interface RateLimitRule {
  maximumRequests: number;
  windowSeconds: number;
}

const requestTimestampsByKey = new Map<string, number[]>();

export function enforceRateLimit(
  limitName: string,
  clientIpAddress: string,
  rule: RateLimitRule,
  nowMilliseconds = Date.now(),
): void {
  const rateLimitKey = `${limitName}:${clientIpAddress}`;
  const windowStartMilliseconds = nowMilliseconds - rule.windowSeconds * 1000;
  const recentRequestTimestamps = (requestTimestampsByKey.get(rateLimitKey) ?? []).filter(
    (requestTimestamp) => requestTimestamp > windowStartMilliseconds,
  );

  if (recentRequestTimestamps.length >= rule.maximumRequests) {
    requestTimestampsByKey.set(rateLimitKey, recentRequestTimestamps);
    throw new ApiError('too-many-requests', USER_FACING_ERROR_MESSAGES.tooManyRequests);
  }

  recentRequestTimestamps.push(nowMilliseconds);
  requestTimestampsByKey.set(rateLimitKey, recentRequestTimestamps);
}

export function resetRateLimitsForTests(): void {
  requestTimestampsByKey.clear();
}
