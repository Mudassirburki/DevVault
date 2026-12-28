import { getLanguageMeta } from '@/constants';

import type { PopularLanguageItem } from '../types/dashboard';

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
