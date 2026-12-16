export type AiProvider = 'openai' | 'anthropic';

export interface HealthResponse {
  ok: true;
  aiProvider: AiProvider | null;
  krogerConfigured: boolean;
  checkedAt: string;
}
