import { getLanguageMeta } from '@/constants';

import type {
  DashboardStatItem,
  PopularLanguageItem,
  RecentSnippetPreview,
} from '../types/dashboard';

/**
 * Temporary Phase 2 preview data.
 * Isolated from persistence — will be replaced by SQLite & filesystem queries in later phases.
 */
export const PREVIEW_RECENT_SNIPPETS: RecentSnippetPreview[] = [
  {
    id: 'preview-debounce',
    title: 'Debounce Hook',
    description: 'Delays value updates until user input settles.',
    language: 'typescript',
    filename: 'useDebounce.ts',
    tags: ['react', 'hooks'],
    isFavorite: true,
    createdAt: '2026-12-24T10:00:00Z',
    updatedAt: '2026-12-26T09:15:00Z',
    updatedLabel: 'Today',
    code: `export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delay = 300
) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
  },
  {
    id: 'preview-retry',
    title: 'Async Retry Helper',
    description: 'Exponential backoff wrapper for resilient API calls.',
    language: 'javascript',
    filename: 'retry.js',
    tags: ['async', 'fetch'],
    isFavorite: false,
    createdAt: '2026-12-22T14:30:00Z',
    updatedAt: '2026-12-25T16:40:00Z',
    updatedLabel: 'Yesterday',
    code: `export async function withRetry(task, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await task();
    } catch (err) {
      if (attempt === retries) throw err;
    }
  }
}`,
  },
  {
    id: 'preview-lru',
    title: 'LRU Cache Decorator',
    description: 'Memoizes expensive lookups with bounded capacity.',
    language: 'python',
    filename: 'cache_utils.py',
    tags: ['python', 'performance'],
    isFavorite: true,
    createdAt: '2026-12-20T08:00:00Z',
    updatedAt: '2026-12-24T11:20:00Z',
    updatedLabel: '2d ago',
    code: `from functools import lru_cache

@lru_cache(maxsize=128)
def resolve_token(key: str) -> str:
    return key.strip().lower()`,
  },
];

export const PREVIEW_DASHBOARD_STATS: DashboardStatItem[] = [
  {
    id: 'total',
    label: 'Total Snippets',
    value: '—',
    iosIcon: 'chevron.left.forwardslash.chevron.right',
    androidIcon: 'code',
    webIcon: 'code',
  },
  {
    id: 'favorites',
    label: 'Favorites',
    value: '—',
    iosIcon: 'star.fill',
    androidIcon: 'star',
    webIcon: 'star',
  },
  {
    id: 'files',
    label: 'Saved Files',
    value: '—',
    iosIcon: 'folder.fill',
    androidIcon: 'folder',
    webIcon: 'folder',
  },
];

export const POPULAR_LANGUAGES: PopularLanguageItem[] = (
  ['javascript', 'typescript', 'python', 'java', 'cpp'] as const
).map((lang) => {
  const meta = getLanguageMeta(lang);
  return {
    id: meta.id,
    label: meta.label,
    extension: meta.extension,
    color: meta.color,
  };
});
