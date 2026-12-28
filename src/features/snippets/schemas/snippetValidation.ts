import type { SnippetDraft } from '@/types';

export interface SnippetValidationErrors {
  title?: string;
  code?: string;
}

export function validateSnippetDraft(draft: SnippetDraft): SnippetValidationErrors {
  const errors: SnippetValidationErrors = {};

  if (draft.title.trim().length === 0) {
    errors.title = 'Title is required.';
  } else if (draft.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (draft.code.trim().length === 0) {
    errors.code = 'Code content is required.';
  }

  return errors;
}

export function hasValidationErrors(errors: SnippetValidationErrors): boolean {
  return Boolean(errors.title || errors.code);
}
