// Types shared by the frontend and backend. If the API's data shape changes,
// both sides get a type error instead of a runtime bug.

export type AiProvider = 'openai' | 'anthropic';

export interface HealthResponse {
  ok: true;
  /** Which AI provider the backend will use, or null if no key is set. */
  aiProvider: AiProvider | null;
  /** Whether both Kroger credentials are set. */
  krogerConfigured: boolean;
  time: string;
}
