import { useCallback, useEffect, useState } from 'react';

import {
  clearAICredentials,
  DEFAULT_AI_MODEL,
  DEFAULT_AI_PROVIDER,
  getMaskedAIConfig,
  saveAICredentials,
} from '@/services/ai';

import type { MaskedAIConfig } from '../types';

export function useAICredentials() {
  const [config, setConfig] = useState<MaskedAIConfig>({
    status: 'unconfigured',
    hasKey: false,
    maskedKey: null,
    providerId: DEFAULT_AI_PROVIDER,
    model: DEFAULT_AI_MODEL,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const masked = await getMaskedAIConfig();
      setConfig(masked);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to load AI credentials.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveKey = useCallback(async (apiKey: string, model?: string) => {
    setSaving(true);
    setError(null);
    try {
      const updated = await saveAICredentials(
        apiKey,
        DEFAULT_AI_PROVIDER,
        model ?? DEFAULT_AI_MODEL
      );
      setConfig(updated);
      return updated;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to save API key.';
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const removeKey = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const cleared = await clearAICredentials();
      setConfig(cleared);
      return cleared;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to remove API key.';
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    config,
    loading,
    saving,
    error,
    refresh,
    saveKey,
    removeKey,
  };
}
