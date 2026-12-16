import { describe, expect, it } from 'vitest';
import { getHealth } from '../src/handlers/health';
import { getAiModel, getAiProvider } from '../src/config/env';

describe('health', () => {
  it('reports nothing configured when env is empty', () => {
    const health = getHealth({});
    expect(health.aiProvider).toBeNull();
    expect(health.krogerConfigured).toBe(false);
  });

  it('detects OpenAI and Kroger without exposing secrets', () => {
    const health = getHealth({
      OPENAI_API_KEY: 'sk-secret',
      KROGER_CLIENT_ID: 'id',
      KROGER_CLIENT_SECRET: 'secret',
    });
    expect(health.aiProvider).toBe('openai');
    expect(health.krogerConfigured).toBe(true);
    expect(JSON.stringify(health)).not.toContain('secret');
  });
});

describe('AI provider config', () => {
  it('prefers OpenAI when both keys are set', () => {
    expect(getAiProvider({ OPENAI_API_KEY: 'a', ANTHROPIC_API_KEY: 'b' })).toBe('openai');
  });

  it('falls back to Anthropic', () => {
    expect(getAiProvider({ ANTHROPIC_API_KEY: 'b' })).toBe('anthropic');
  });

  it('uses the cheapest default model unless overridden', () => {
    expect(getAiModel('openai', {})).toBe('gpt-6-luna');
    expect(getAiModel('openai', { OPENAI_MODEL: 'gpt-5.6-luna' })).toBe('gpt-5.6-luna');
  });
});
