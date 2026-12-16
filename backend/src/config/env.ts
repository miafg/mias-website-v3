import type { AiProvider } from '../../../shared/types';
import { DEFAULT_MODELS } from './constants';

type EnvironmentVariables = Record<string, string | undefined>;

function isVariableSet(environment: EnvironmentVariables, variableName: string): boolean {
  return Boolean(environment[variableName]?.trim());
}

/** OpenAI wins if both keys are set. Returns null when neither is configured. */
export function getConfiguredAiProvider(
  environment: EnvironmentVariables = process.env,
): AiProvider | null {
  if (isVariableSet(environment, 'OPENAI_API_KEY')) return 'openai';
  if (isVariableSet(environment, 'ANTHROPIC_API_KEY')) return 'anthropic';
  return null;
}

/** The model to call for a provider: the env override if set, else the cheapest default. */
export function getAiModelName(
  provider: AiProvider,
  environment: EnvironmentVariables = process.env,
): string {
  const modelOverride =
    provider === 'openai' ? environment.OPENAI_MODEL : environment.ANTHROPIC_MODEL;
  return modelOverride?.trim() || DEFAULT_MODELS[provider];
}

export function isKrogerConfigured(environment: EnvironmentVariables = process.env): boolean {
  return (
    isVariableSet(environment, 'KROGER_CLIENT_ID') &&
    isVariableSet(environment, 'KROGER_CLIENT_SECRET')
  );
}
