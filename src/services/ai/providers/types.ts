import type { AIProviderId, AIRequest, AIResponse } from '@/features/ai/types';

export interface AIProvider {
  readonly id: AIProviderId;
  readonly displayName: string;
  generate(
    request: AIRequest,
    apiKey: string,
    model: string,
    signal?: AbortSignal
  ): Promise<AIResponse>;
}
