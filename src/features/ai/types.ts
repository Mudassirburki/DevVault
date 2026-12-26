export type AIProviderStatus = 'unconfigured' | 'ready';

export interface AIAssistantConfig {
  status: AIProviderStatus;
  model?: string;
}
