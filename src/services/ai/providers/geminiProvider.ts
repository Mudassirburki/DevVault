import { sanitizeApiKeyInput } from '@/features/ai/schemas/aiConfigValidation';
import {
  AIServiceError,
  type AIAction,
  type AIRequest,
  type AIResponse,
} from '@/features/ai/types';

import type { AIProvider } from './types';

export const GEMINI_API_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/models';
export const GEMINI_DEFAULT_MODEL = 'gemini-3.1-flash-lite';

export function buildGeminiGenerateContentUrl(model: string): string {
  const cleanModel = model.trim() || GEMINI_DEFAULT_MODEL;
  return `${GEMINI_API_BASE_URL}/${encodeURIComponent(cleanModel)}:generateContent`;
}

interface GeminiGenerateContentRequest {
  contents: Array<{
    parts: Array<{
      text: string;
    }>;
  }>;
}

interface GeminiCandidatePart {
  text?: string;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiCandidatePart[];
  };
}

interface GeminiErrorPayload {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

interface GeminiGenerateContentResponse extends GeminiErrorPayload {
  candidates?: GeminiCandidate[];
}

const ACTION_INSTRUCTIONS: Record<AIAction, string> = {
  explain:
    'Explain clearly how this code works, its key concepts, and its control flow.',
  summarize:
    'Provide a concise summary of the snippet purpose, inputs, outputs, and side effects.',
  improve:
    'Suggest concrete improvements for readability, performance, type safety, and maintainability.',
  find_bugs:
    'Identify potential bugs, edge cases, race conditions, or error-handling gaps. Clearly distinguish possible bugs from confirmed bugs.',
  line_by_line:
    'Walk through the code line-by-line or block-by-block in order, explaining what each part does.',
};

function buildGeminiPrompt(request: AIRequest): string {
  return [
    'You are DevVault AI, a concise senior software engineer assisting inside a mobile developer snippet vault.',
    'Do not execute generated code. Respond in clear plain text or markdown without unnecessary filler.',
    '',
    `Task: ${ACTION_INSTRUCTIONS[request.action]}`,
    `Snippet Title: ${request.title}`,
    `Programming Language: ${request.language}`,
    '',
    'Source Code:',
    '```' + request.language,
    request.code,
    '```',
  ].join('\n');
}

function sanitizeDiagnosticText(text: string, apiKey: string): string {
  if (!apiKey) {
    return text;
  }
  return text.split(apiKey).join('[REDACTED]');
}

function logDevDiagnostic(
  event: string,
  details: {
    model: string;
    status?: number | string;
    durationMs?: number;
    message?: string;
  }
): void {
  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return;
  }
  const parts = [`[DevVault AI] ${event}`, `model=${details.model}`];
  if (details.status !== undefined) {
    parts.push(`status=${details.status}`);
  }
  if (details.durationMs !== undefined) {
    parts.push(`duration=${details.durationMs}ms`);
  }
  if (details.message) {
    parts.push(`message=${details.message}`);
  }
  console.info(parts.join(' | '));
}

function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return false;
  }
  return (err as { name?: unknown }).name === 'AbortError';
}

function extractGeneratedText(
  payload: GeminiGenerateContentResponse | null
): string | null {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts) || parts.length === 0) {
    return null;
  }

  const primaryText = parts[0]?.text;
  if (parts.length === 1 && typeof primaryText === 'string') {
    const trimmed = primaryText.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  const combined = parts
    .map((part) => (typeof part.text === 'string' ? part.text.trim() : ''))
    .filter((text) => text.length > 0)
    .join('\n\n')
    .trim();

  return combined.length > 0 ? combined : null;
}

function mapHttpError(
  status: number,
  googleMessage?: string
): AIServiceError {
  const suffix = googleMessage ? ` (${googleMessage})` : '';

  switch (status) {
    case 400:
      return new AIServiceError(
        'PROVIDER_ERROR',
        `Invalid request sent to Gemini (HTTP 400). Check your model ID or snippet input.${suffix}`
      );
    case 401:
      return new AIServiceError(
        'INVALID_API_KEY',
        `Unauthorized Gemini API key (HTTP 401). Please update your key in Settings.${suffix}`
      );
    case 403:
      return new AIServiceError(
        'INVALID_API_KEY',
        `Gemini API access forbidden (HTTP 403). Verify your API key permissions in Settings.${suffix}`
      );
    case 404:
      return new AIServiceError(
        'PROVIDER_ERROR',
        `Configured Gemini model or endpoint was not found (HTTP 404).${suffix}`
      );
    case 429:
      return new AIServiceError(
        'RATE_LIMITED',
        `Gemini API rate limit exceeded (HTTP 429). Please wait a moment and retry.${suffix}`
      );
    case 500:
      return new AIServiceError(
        'PROVIDER_ERROR',
        `Gemini server encountered an internal error (HTTP 500). Please retry shortly.${suffix}`
      );
    case 503:
      return new AIServiceError(
        'PROVIDER_ERROR',
        `Gemini service is temporarily unavailable due to server load (HTTP 503). Please retry shortly.${suffix}`
      );
    default:
      return new AIServiceError(
        'PROVIDER_ERROR',
        `Gemini returned an unexpected server error (HTTP ${status}).${suffix}`
      );
  }
}

export const geminiProvider: AIProvider = {
  id: 'gemini',
  displayName: 'Google Gemini',

  async generate(
    request: AIRequest,
    apiKey: string,
    model: string,
    signal?: AbortSignal
  ): Promise<AIResponse> {
    const cleanModel = model.trim() || GEMINI_DEFAULT_MODEL;
    const cleanKey = sanitizeApiKeyInput(apiKey);
    if (!cleanKey || !/^[\x21-\x7E]+$/.test(cleanKey)) {
      throw new AIServiceError(
        'INVALID_API_KEY',
        'Stored Gemini API key contains invalid characters. Please re-enter it in Settings.'
      );
    }

    const url = buildGeminiGenerateContentUrl(cleanModel);
    const requestBody: GeminiGenerateContentRequest = {
      contents: [
        {
          parts: [
            {
              text: buildGeminiPrompt(request),
            },
          ],
        },
      ],
    };

    const startedAt = Date.now();
    logDevDiagnostic('Request started', {
      model: cleanModel,
      message: `endpoint=${url}`,
    });

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cleanKey,
        },
        body: JSON.stringify(requestBody),
        signal,
      });
    } catch (err: unknown) {
      const durationMs = Date.now() - startedAt;
      if (isAbortError(err)) {
        logDevDiagnostic('Request timed out', {
          model: cleanModel,
          status: 'TIMEOUT',
          durationMs,
        });
        throw new AIServiceError(
          'TIMEOUT',
          'The Gemini request timed out. Please try again.'
        );
      }

      const rawMessage =
        err instanceof Error ? err.message : 'Unknown network error';
      const safeMessage = sanitizeDiagnosticText(rawMessage, cleanKey);
      logDevDiagnostic('Fetch exception', {
        model: cleanModel,
        status: 'FETCH_ERROR',
        durationMs,
        message: safeMessage,
      });

      if (/header|illegalargument|invalid/i.test(safeMessage)) {
        throw new AIServiceError(
          'INVALID_API_KEY',
          'Unable to send request due to invalid API key formatting. Re-enter your key in Settings.'
        );
      }

      throw new AIServiceError(
        'NETWORK_UNAVAILABLE',
        `Unable to reach Google Gemini (${safeMessage}). Check your device internet connection.`
      );
    }

    const durationMs = Date.now() - startedAt;
    let data: GeminiGenerateContentResponse | null = null;
    try {
      data = (await response.json()) as GeminiGenerateContentResponse;
    } catch {
      data = null;
    }

    if (!response.ok) {
      const rawGoogleMsg = data?.error?.message;
      const safeGoogleMsg = rawGoogleMsg
        ? sanitizeDiagnosticText(rawGoogleMsg, cleanKey)
        : undefined;
      logDevDiagnostic('HTTP error response', {
        model: cleanModel,
        status: response.status,
        durationMs,
        message: safeGoogleMsg ?? 'No error message in response body',
      });
      throw mapHttpError(response.status, safeGoogleMsg);
    }

    const content = extractGeneratedText(data);
    if (!content) {
      logDevDiagnostic('Empty response', {
        model: cleanModel,
        status: response.status,
        durationMs,
        message: 'candidates[0].content.parts[0].text was empty',
      });
      throw new AIServiceError(
        'EMPTY_RESPONSE',
        'Gemini returned an empty response. Please retry.'
      );
    }

    logDevDiagnostic('Request succeeded', {
      model: cleanModel,
      status: response.status,
      durationMs,
    });

    return {
      content,
      model: cleanModel,
      providerId: 'gemini',
    };
  },
};
