import type { AiProvider } from '../../../shared/types';
import { DEFAULT_MODELS } from './constants';

type Env = Record<string, string | undefined>;

const has = (env: Env, key: string) => Boolean(env[key]?.trim());

/** OpenAI wins if both keys are set. Returns null when neither is configured. */
export function getAiProvider(env: Env = process.env): AiProvider | null {
  if (has(env, 'OPENAI_API_KEY')) return 'openai';
  if (has(env, 'ANTHROPIC_API_KEY')) return 'anthropic';
  return null;
}

export function getAiModel(provider: AiProvider, env: Env = process.env): string {
  const override = provider === 'openai' ? env.OPENAI_MODEL : env.ANTHROPIC_MODEL;
  return override?.trim() || DEFAULT_MODELS[provider];
}

export function isKrogerConfigured(env: Env = process.env): boolean {
  return has(env, 'KROGER_CLIENT_ID') && has(env, 'KROGER_CLIENT_SECRET');
}
