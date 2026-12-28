export type ExportFormat = 'txt' | 'js' | 'json';

export interface ExportFormatOption {
  format: ExportFormat;
  label: string;
  extension: '.txt' | '.js' | '.json';
  mimeType: string;
  uti: string;
  description: string;
}

export interface FormattedExportPayload {
  filename: string;
  extension: '.txt' | '.js' | '.json';
  mimeType: string;
  uti: string;
  content: string;
}
