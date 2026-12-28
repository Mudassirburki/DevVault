import type { Snippet } from '@/types';

import type {
  ExportFormat,
  ExportFormatOption,
  FormattedExportPayload,
} from './types';

export const EXPORT_FORMAT_OPTIONS: readonly ExportFormatOption[] = [
  {
    format: 'txt',
    label: 'Plain Text (.txt)',
    extension: '.txt',
    mimeType: 'text/plain',
    uti: 'public.plain-text',
    description: 'Title, language, tags, description, and code content',
  },
  {
    format: 'js',
    label: 'JavaScript (.js)',
    extension: '.js',
    mimeType: 'text/javascript',
    uti: 'com.netscape.javascript-source',
    description: 'Raw code content saved with .js extension',
  },
  {
    format: 'json',
    label: 'JSON (.json)',
    extension: '.json',
    mimeType: 'application/json',
    uti: 'public.json',
    description: 'Complete snippet metadata, tags, and timestamps',
  },
] as const;

export function sanitizeExportFileStem(title: string): string {
  const cleaned = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 64) : 'snippet';
}

export function formatSnippetForExport(
  snippet: Snippet,
  format: ExportFormat
): FormattedExportPayload {
  const option =
    EXPORT_FORMAT_OPTIONS.find((item) => item.format === format) ??
    EXPORT_FORMAT_OPTIONS[0];
  const stem = sanitizeExportFileStem(snippet.title);
  const filename = `${stem}${option.extension}`;

  if (format === 'js') {
    return {
      filename,
      extension: option.extension,
      mimeType: option.mimeType,
      uti: option.uti,
      content: snippet.code,
    };
  }

  if (format === 'json') {
    const jsonPayload = {
      id: snippet.id,
      title: snippet.title,
      code: snippet.code,
      language: snippet.language,
      description: snippet.description ?? null,
      tags: snippet.tags,
      is_favorite: snippet.isFavorite,
      created_at: snippet.createdAt,
      updated_at: snippet.updatedAt,
    };
    return {
      filename,
      extension: option.extension,
      mimeType: option.mimeType,
      uti: option.uti,
      content: JSON.stringify(jsonPayload, null, 2),
    };
  }

  const tagsLine = snippet.tags.length > 0 ? snippet.tags.join(', ') : 'None';
  const descriptionLine = snippet.description?.trim() || 'None';
  const txtContent = [
    `Title: ${snippet.title}`,
    `Language: ${snippet.language}`,
    `Tags: ${tagsLine}`,
    `Description: ${descriptionLine}`,
    '',
    '--- Code ---',
    snippet.code,
  ].join('\n');

  return {
    filename,
    extension: option.extension,
    mimeType: option.mimeType,
    uti: option.uti,
    content: txtContent,
  };
}
