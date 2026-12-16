import { describe, expect, it } from 'vitest';
import { buildHealthReport } from '../src/handlers/health.js';
import { getAiModelName, getConfiguredAiProvider } from '../src/config/env.js';

describe('buildHealthReport', () => {
  it('reports nothing configured when no env vars are set', () => {
    const healthReport = buildHealthReport({});
    expect(healthReport.aiProvider).toBeNull();
    expect(healthReport.krogerConfigured).toBe(false);
  });

  it('detects OpenAI and Kroger without exposing secret values', () => {
    const healthReport = buildHealthReport({
      OPEN_AI_API_KEY: 'sk-secret',
      KROGER_ACCOUNT_ID: 'id',
      KROGER_CLIENT_SECRET: 'secret',
    });
    expect(healthReport.aiProvider).toBe('openai');
    expect(healthReport.krogerConfigured).toBe(true);
    expect(JSON.stringify(healthReport)).not.toContain('secret');
  });
});

describe('AI provider config', () => {
  it('prefers OpenAI when both keys are set', () => {
    expect(getConfiguredAiProvider({ OPEN_AI_API_KEY: 'a', ANTHROPIC_API_KEY: 'b' })).toBe(
      'openai',
    );
  });

  it('falls back to Anthropic', () => {
    expect(getConfiguredAiProvider({ ANTHROPIC_API_KEY: 'b' })).toBe('anthropic');
  });

  it('uses the cheapest default model unless overridden', () => {
    expect(getAiModelName('openai', {})).toBe('gpt-6-luna');
    expect(getAiModelName('openai', { OPEN_AI_MODEL: 'gpt-5.6-luna' })).toBe('gpt-5.6-luna');
  });
});
