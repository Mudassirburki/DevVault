import { saveTextFileToVault } from '@/services/filesystem';
import { shareLocalFile } from '@/services/sharing';
import type { Snippet, VaultEntry } from '@/types';

import { formatSnippetForExport } from './formatters';
import type { ExportFormat } from './types';

export async function exportSnippetLocally(
  snippet: Snippet,
  format: ExportFormat
): Promise<VaultEntry> {
  const payload = formatSnippetForExport(snippet, format);
  return saveTextFileToVault(payload.filename, payload.content, payload.mimeType);
}

export async function exportAndShareSnippet(
  snippet: Snippet,
  format: ExportFormat
): Promise<VaultEntry> {
  const payload = formatSnippetForExport(snippet, format);
  const savedEntry = await saveTextFileToVault(
    payload.filename,
    payload.content,
    payload.mimeType
  );

  await shareLocalFile(savedEntry.uri, {
    mimeType: payload.mimeType,
    uti: payload.uti,
    dialogTitle: `Share ${snippet.title}`,
  });

  return savedEntry;
}
