import { router } from 'expo-router';
import { useMemo, useState } from 'react';

import { ScreenContainer, SearchInput } from '@/components';
import type { CodeLanguage } from '@/types';

import {
  DashboardHeader,
  DashboardStats,
  PopularLanguagesSection,
  QuickActions,
  RecentSnippetsSection,
} from './components';
import {
  POPULAR_LANGUAGES,
  PREVIEW_DASHBOARD_STATS,
  PREVIEW_RECENT_SNIPPETS,
} from './services';

export function SnippetsOverview() {
  const [query, setQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage | null>(null);
  const [snippets, setSnippets] = useState(PREVIEW_RECENT_SNIPPETS);

  const filteredSnippets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return snippets.filter((snippet) => {
      const matchesLanguage =
        selectedLanguage === null || snippet.language === selectedLanguage;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        snippet.title.toLowerCase().includes(normalizedQuery) ||
        snippet.language.toLowerCase().includes(normalizedQuery) ||
        snippet.code.toLowerCase().includes(normalizedQuery);
      return matchesLanguage && matchesQuery;
    });
  }, [query, selectedLanguage, snippets]);

  const handleToggleFavorite = (snippetId: string) => {
    setSnippets((prev) =>
      prev.map((item) =>
        item.id === snippetId ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleSelectLanguage = (language: CodeLanguage) => {
    setSelectedLanguage((prev) => (prev === language ? null : language));
  };

  const hasActiveFilter = query.trim().length > 0 || selectedLanguage !== null;

  const handleResetFilter = () => {
    setQuery('');
    setSelectedLanguage(null);
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <DashboardHeader onPressSettings={() => router.push('/(tabs)/settings')} />

      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search snippets, languages, or code..."
      />

      <DashboardStats stats={PREVIEW_DASHBOARD_STATS} />

      <QuickActions
        onCreateSnippet={() => router.push('/snippets/create')}
        onBrowseFiles={() => router.push('/(tabs)/files')}
      />

      <PopularLanguagesSection
        languages={POPULAR_LANGUAGES}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
      />

      <RecentSnippetsSection
        snippets={filteredSnippets}
        onPressSnippet={(id) => router.push(`/snippets/${id}`)}
        onToggleFavorite={handleToggleFavorite}
        onResetFilter={hasActiveFilter ? handleResetFilter : undefined}
      />
    </ScreenContainer>
  );
}
