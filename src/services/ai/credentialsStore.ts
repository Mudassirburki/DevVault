import * as SecureStore from 'expo-secure-store';

import {
  maskApiKey,
  sanitizeApiKeyInput,
  validateApiKeyInput,
} from '@/features/ai/schemas/aiConfigValidation';
import type { AIProviderId, MaskedAIConfig } from '@/features/ai/types';

import { GEMINI_DEFAULT_MODEL } from './providers/geminiProvider';

const SECURE_API_KEY_STORE_KEY = 'devvault_ai_api_key';
const SECURE_PROVIDER_STORE_KEY = 'devvault_ai_provider';
const SECURE_MODEL_STORE_KEY = 'devvault_ai_model';

export const DEFAULT_AI_PROVIDER: AIProviderId = 'gemini';
export const DEFAULT_AI_MODEL = GEMINI_DEFAULT_MODEL;

export async function saveAICredentials(
  rawApiKey: string,
  providerId: AIProviderId = DEFAULT_AI_PROVIDER,
  model: string = DEFAULT_AI_MODEL
): Promise<MaskedAIConfig> {
  const validationError = validateApiKeyInput(rawApiKey);
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanKey = sanitizeApiKeyInput(rawApiKey);
  const cleanModel = model.trim() || DEFAULT_AI_MODEL;

  await SecureStore.setItemAsync(SECURE_API_KEY_STORE_KEY, cleanKey);
  await SecureStore.setItemAsync(SECURE_PROVIDER_STORE_KEY, providerId);
  await SecureStore.setItemAsync(SECURE_MODEL_STORE_KEY, cleanModel);

  return {
    status: 'ready',
    hasKey: true,
    maskedKey: maskApiKey(cleanKey),
    providerId,
    model: cleanModel,
  };
}

export async function getMaskedAIConfig(): Promise<MaskedAIConfig> {
  const [storedKey, storedProvider, storedModel] = await Promise.all([
    SecureStore.getItemAsync(SECURE_API_KEY_STORE_KEY),
    SecureStore.getItemAsync(SECURE_PROVIDER_STORE_KEY),
    SecureStore.getItemAsync(SECURE_MODEL_STORE_KEY),
  ]);

  const providerId: AIProviderId =
    storedProvider === 'gemini' ? storedProvider : DEFAULT_AI_PROVIDER;
  const rawModel = storedModel?.trim();
  const model =
    rawModel && rawModel !== 'gemini-3.8-flash' ? rawModel : DEFAULT_AI_MODEL;
  const hasKey = Boolean(storedKey && storedKey.trim().length > 0);

  return {
    status: hasKey ? 'ready' : 'unconfigured',
    hasKey,
    maskedKey: hasKey && storedKey ? maskApiKey(storedKey) : null,
    providerId,
    model,
  };
}

export async function getStoredApiKey(): Promise<string | null> {
  const key = await SecureStore.getItemAsync(SECURE_API_KEY_STORE_KEY);
  return key?.trim() || null;
}

export async function clearAICredentials(): Promise<MaskedAIConfig> {
  await Promise.all([
    SecureStore.deleteItemAsync(SECURE_API_KEY_STORE_KEY),
    SecureStore.deleteItemAsync(SECURE_PROVIDER_STORE_KEY),
    SecureStore.deleteItemAsync(SECURE_MODEL_STORE_KEY),
  ]);

  return {
    status: 'unconfigured',
    hasKey: false,
    maskedKey: null,
    providerId: DEFAULT_AI_PROVIDER,
    model: DEFAULT_AI_MODEL,
  };
}
