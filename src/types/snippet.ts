export type CodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'rust'
  | 'go'
  | 'sql'
  | 'bash'
  | 'json'
  | 'markdown';

export interface Snippet {
  id: string;
  title: string;
  description?: string;
  code: string;
  language: CodeLanguage;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SnippetDraft {
  title: string;
  description?: string;
  code: string;
  language: CodeLanguage;
  tags: string[];
}
