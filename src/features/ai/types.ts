import type { CodeLanguage } from '@/types';

export type AIAction =
  | 'explain'
  | 'summarize'
  | 'improve'
  | 'find_bugs'
  | 'line_by_line';

export interface AIActionOption {
  id: AIAction;
  label: string;
  description: string;
  iosIcon: string;
  androidIcon: string;
  webIcon: string;
}

export const AI_ACTIONS: readonly AIActionOption[] = [
  {
    id: 'explain',
    label: 'Explain Code',
    description: 'Clear overview of how this snippet works',
    iosIcon: 'sparkles',
    androidIcon: 'auto_awesome',
    webIcon: 'auto_awesome',
  },
  {
    id: 'summarize',
    label: 'Summarize Code',
    description: 'Concise summary of purpose and inputs/outputs',
    iosIcon: 'text.alignleft',
    androidIcon: 'summarize',
    webIcon: 'summarize',
  },
  {
    id: 'improve',
    label: 'Improve Code',
    description: 'Readability, performance, and best-practice tips',
    iosIcon: 'wand.and.stars',
    androidIcon: 'auto_fix_high',
    webIcon: 'auto_fix_high',
  },
  {
    id: 'find_bugs',
    label: 'Find Potential Bugs',
    description: 'Edge cases, error handling, and safety checks',
    iosIcon: 'ladybug',
    androidIcon: 'bug_report',
    webIcon: 'bug_report',
  },
  {
    id: 'line_by_line',
    label: 'Line-by-Line',
    description: 'Step-by-step walkthrough of each code block',
    iosIcon: 'list.number',
    androidIcon: 'format_list_numbered',
    webIcon: 'format_list_numbered',
  },
] as const;

export type AIProviderId = 'gemini';

export type AIProviderStatus = 'unconfigured' | 'ready';

export interface AIProviderConfig {
  providerId: AIProviderId;
  model: string;
}

export interface MaskedAIConfig {
  status: AIProviderStatus;
  hasKey: boolean;
  maskedKey: string | null;
  providerId: AIProviderId;
  model: string;
}

export interface AIRequest {
  title: string;
  language: CodeLanguage;
  code: string;
  action: AIAction;
}

export interface AIResponse {
  content: string;
  model: string;
  providerId: AIProviderId;
}

export type AIErrorCode =
  | 'MISSING_API_KEY'
  | 'INVALID_API_KEY'
  | 'NETWORK_UNAVAILABLE'
  | 'RATE_LIMITED'
  | 'TIMEOUT'
  | 'EMPTY_RESPONSE'
  | 'PROVIDER_ERROR';

export class AIServiceError extends Error {
  readonly code: AIErrorCode;

  constructor(code: AIErrorCode, message: string) {
    super(message);
    this.name = 'AIServiceError';
    this.code = code;
  }
}
