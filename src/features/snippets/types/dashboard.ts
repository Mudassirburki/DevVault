import type { CodeLanguage, Snippet } from '@/types';

export interface DashboardStatItem {
  id: 'total' | 'favorites' | 'files';
  label: string;
  value: string;
  iosIcon: string;
  androidIcon: string;
  webIcon: string;
}

export interface QuickActionItem {
  id: 'create-snippet' | 'browse-files';
  title: string;
  subtitle: string;
  iosIcon: string;
  androidIcon: string;
  webIcon: string;
  accent?: boolean;
}

export interface RecentSnippetPreview extends Snippet {
  filename: string;
  updatedLabel: string;
}

export interface PopularLanguageItem {
  id: CodeLanguage;
  label: string;
  extension: string;
  color: string;
}
