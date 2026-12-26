export type ExportFormat = 'json' | 'markdown';

export interface ExportOptions {
  format: ExportFormat;
  includeMetadata: boolean;
}
