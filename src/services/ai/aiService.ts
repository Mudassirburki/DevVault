import { validateApiKeyInput } from '@/features/ai/schemas/aiConfigValidation';
import {
  AIServiceError,
  type AIProviderId,
  type AIRequest,
  type AIResponse,
} from '@/features/ai/types';

import {
  DEFAULT_AI_MODEL,
  getMaskedAIConfig,
  getStoredApiKey,
} from './credentialsStore';
import { geminiProvider } from './providers/geminiProvider';
import type { AIProvider } from './providers/types';

const PROVIDERS: Record<AIProviderId, AIProvider> = {
  gemini: geminiProvider,
};

const DEFAULT_TIMEOUT_MS = 30_000;
const TEST_TIMEOUT_MS = 15_000;

export async function generateAIResponse(request: AIRequest): Promise<AIResponse> {
  const [config, apiKey] = await Promise.all([
    getMaskedAIConfig(),
    getStoredApiKey(),
  ]);

  if (!apiKey) {
    throw new AIServiceError(
      'MISSING_API_KEY',
      'No Gemini API key configured. Add your API key in Settings to use the AI Assistant.'
    );
  }

  const provider = PROVIDERS[config.providerId];
  if (!provider) {
    throw new AIServiceError(
      'PROVIDER_ERROR',
      `Unsupported AI provider "${config.providerId}".`
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    return await provider.generate(request, apiKey, config.model, controller.signal);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function testAIConnection(
  candidateKey?: string,
  candidateModel?: string
): Promise<{ model: string }> {
  const [config, storedKey] = await Promise.all([
    getMaskedAIConfig(),
    getStoredApiKey(),
  ]);

  const trimmedCandidate = candidateKey?.trim();
  const apiKeyToTest = trimmedCandidate || storedKey;
  if (!apiKeyToTest) {
    throw new AIServiceError(
      'MISSING_API_KEY',
      'Enter or save a Gemini API key first.'
    );
  }

  if (trimmedCandidate) {
    const validationError = validateApiKeyInput(trimmedCandidate);
    if (validationError) {
      throw new AIServiceError('INVALID_API_KEY', validationError);
    }
  }

  const modelToTest =
    candidateModel?.trim() || config.model || DEFAULT_AI_MODEL;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TEST_TIMEOUT_MS);

  try {
    const result = await geminiProvider.generate(
      {
        title: 'Connection Check',
        language: 'typescript',
        code: 'export const ping = () => "pong";',
        action: 'summarize',
      },
      apiKeyToTest,
      modelToTest,
      controller.signal
    );
    return { model: result.model };
  } finally {
    clearTimeout(timeoutId);
  }
}
