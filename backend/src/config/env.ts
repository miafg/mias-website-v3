import type { AiProvider } from '../../../shared/types.js';
import { CHEAPEST_MODEL_BY_PROVIDER } from './constants.js';

type EnvironmentVariables = Record<string, string | undefined>;

function isVariableSet(environment: EnvironmentVariables, variableName: string): boolean {
  return Boolean(environment[variableName]?.trim());
}

export function getConfiguredAiProvider(
  environment: EnvironmentVariables = process.env,
): AiProvider | null {
  if (isVariableSet(environment, 'OPEN_AI_API_KEY')) return 'openai';
  if (isVariableSet(environment, 'ANTHROPIC_API_KEY')) return 'anthropic';
  return null;
}

export function getAiModelName(
  provider: AiProvider,
  environment: EnvironmentVariables = process.env,
): string {
  const modelOverride =
    provider === 'openai' ? environment.OPEN_AI_MODEL : environment.ANTHROPIC_MODEL;
  return modelOverride?.trim() || CHEAPEST_MODEL_BY_PROVIDER[provider];
}

export function isKrogerConfigured(environment: EnvironmentVariables = process.env): boolean {
  return (
    isVariableSet(environment, 'KROGER_ACCOUNT_ID') &&
    isVariableSet(environment, 'KROGER_CLIENT_SECRET')
  );
}

export function getAiApiKey(
  provider: AiProvider,
  environment: EnvironmentVariables = process.env,
): string {
  const variableName = provider === 'openai' ? 'OPEN_AI_API_KEY' : 'ANTHROPIC_API_KEY';
  return environment[variableName]?.trim() ?? '';
}

export function getKrogerCredentials(environment: EnvironmentVariables = process.env): {
  clientId: string;
  clientSecret: string;
} {
  return {
    clientId: environment.KROGER_ACCOUNT_ID?.trim() ?? '',
    clientSecret: environment.KROGER_CLIENT_SECRET?.trim() ?? '',
  };
}
