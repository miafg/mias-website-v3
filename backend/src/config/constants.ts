// Backend constants. Secrets never go here; they come from env vars (see env.ts).

/** Cheapest model per provider; override with OPENAI_MODEL / ANTHROPIC_MODEL. */
export const DEFAULT_MODELS = {
  openai: 'gpt-6-luna',
  anthropic: 'claude-haiku-5-5',
} as const;
