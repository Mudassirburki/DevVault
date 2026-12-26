import type { CodeLanguage } from '@/types';

export interface LanguageMeta {
  id: CodeLanguage;
  label: string;
  extension: string;
  color: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  { id: 'javascript', label: 'JavaScript', extension: '.js', color: '#F7DF1E' },
  { id: 'typescript', label: 'TypeScript', extension: '.ts', color: '#3178C6' },
  { id: 'python', label: 'Python', extension: '.py', color: '#3776AB' },
  { id: 'java', label: 'Java', extension: '.java', color: '#ED8B00' },
  { id: 'cpp', label: 'C++', extension: '.cpp', color: '#00599C' },
  { id: 'rust', label: 'Rust', extension: '.rs', color: '#DEA584' },
  { id: 'go', label: 'Go', extension: '.go', color: '#00ADD8' },
  { id: 'sql', label: 'SQL', extension: '.sql', color: '#E38C00' },
  { id: 'bash', label: 'Bash', extension: '.sh', color: '#4EAA25' },
  { id: 'json', label: 'JSON', extension: '.json', color: '#A1A1B5' },
  { id: 'markdown', label: 'Markdown', extension: '.md', color: '#8B5CF6' },
] as const;

export function getLanguageMeta(language: CodeLanguage): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((item) => item.id === language) ?? {
      id: language,
      label: language,
      extension: `.${language}`,
      color: '#8B5CF6',
    }
  );
}
