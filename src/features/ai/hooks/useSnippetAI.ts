import { useCallback, useEffect, useState } from 'react';

import {
  deleteAIExplanation,
  getAIExplanationsForSnippet,
  saveAIExplanation,
  type AIExplanationRecord,
} from '@/database';
import { generateAIResponse } from '@/services/ai';
import type { Snippet } from '@/types';

import { AIServiceError, type AIAction, type AIErrorCode } from '../types';

export function useSnippetAI(snippet: Snippet | null) {
  const [selectedAction, setSelectedAction] = useState<AIAction>('explain');
  const [generating, setGenerating] = useState(false);
  const [activeResponse, setActiveResponse] = useState<AIExplanationRecord | null>(
    null
  );
  const [history, setHistory] = useState<AIExplanationRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<AIErrorCode | null>(null);

  const loadHistory = useCallback(async () => {
    if (!snippet) return;
    setHistoryLoading(true);
    try {
      const records = await getAIExplanationsForSnippet(snippet.id);
      setHistory(records);
    } catch {
      // Non-fatal: history UI remains empty on read error
    } finally {
      setHistoryLoading(false);
    }
  }, [snippet]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const generate = useCallback(async () => {
    if (!snippet) return;

    setGenerating(true);
    setError(null);
    setErrorCode(null);

    try {
      const aiResult = await generateAIResponse({
        title: snippet.title,
        language: snippet.language,
        code: snippet.code,
        action: selectedAction,
      });

      const savedRecord = await saveAIExplanation({
        snippetId: snippet.id,
        action: selectedAction,
        response: aiResult.content,
      });

      setActiveResponse(savedRecord);
      await loadHistory();
    } catch (err: unknown) {
      if (err instanceof AIServiceError) {
        setError(err.message);
        setErrorCode(err.code);
      } else {
        setError(
          err instanceof Error ? err.message : 'Unexpected AI request error.'
        );
        setErrorCode('PROVIDER_ERROR');
      }
    } finally {
      setGenerating(false);
    }
  }, [snippet, selectedAction, loadHistory]);

  const deleteHistoryItem = useCallback(
    async (explanationId: string) => {
      await deleteAIExplanation(explanationId);
      if (activeResponse?.id === explanationId) {
        setActiveResponse(null);
      }
      await loadHistory();
    },
    [activeResponse, loadHistory]
  );

  return {
    selectedAction,
    setSelectedAction,
    generating,
    activeResponse,
    setActiveResponse,
    history,
    historyLoading,
    error,
    errorCode,
    generate,
    deleteHistoryItem,
  };
}
