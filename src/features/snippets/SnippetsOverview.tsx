import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer, SearchInput } from '@/components';
import {
  getFileStats,
  getSnippetStats,
  searchSnippets,
  toggleFavorite,
  type SnippetStats,
} from '@/database';
import { useDebounce } from '@/hooks/useDebounce';
import { colors, spacing, typography } from '@/theme';
import type { CodeLanguage, FileStats, Snippet } from '@/types';

import {
  DashboardHeader,
  DashboardStats,
  PopularLanguagesSection,
  QuickActions,
  RecentSnippetsSection,
} from './components';
import { POPULAR_LANGUAGES } from './services';
import type { DashboardStatItem } from './types';

export function SnippetsOverview() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);
  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage | null>(null);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [stats, setStats] = useState<SnippetStats>({
    totalSnippets: 0,
    favoriteSnippets: 0,
  });
  const [fileStats, setFileStats] = useState<FileStats>({
    totalFiles: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    try {
      const [fetchedSnippets, fetchedStats, fetchedFileStats] = await Promise.all([
        searchSnippets(debouncedQuery, {
          language: selectedLanguage,
        }),
        getSnippetStats(),
        getFileStats(),
      ]);
      setSnippets(fetchedSnippets);
      setStats(fetchedStats);
      setFileStats(fetchedFileStats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load snippets.');
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, selectedLanguage]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const statItems: DashboardStatItem[] = useMemo(
    () => [
      {
        id: 'total',
        label: 'Total Snippets',
        value: String(stats.totalSnippets),
        iosIcon: 'chevron.left.forwardslash.chevron.right',
        androidIcon: 'code',
        webIcon: 'code',
      },
      {
        id: 'favorites',
        label: 'Favorites',
        value: String(stats.favoriteSnippets),
        iosIcon: 'star.fill',
        androidIcon: 'star',
        webIcon: 'star',
      },
      {
        id: 'files',
        label: 'Saved Files',
        value: String(fileStats.totalFiles),
        iosIcon: 'folder.fill',
        androidIcon: 'folder',
        webIcon: 'folder',
      },
    ],
    [stats, fileStats]
  );

  const handleToggleFavorite = async (snippetId: string) => {
    try {
      await toggleFavorite(snippetId);
      await loadDashboard();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update favorite.');
    }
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
        placeholder="Search title, code, language, or tags..."
      />

      <DashboardStats stats={statItems} />

      <QuickActions
        onCreateSnippet={() => router.push('/snippets/create')}
        onBrowseFiles={() => router.push('/(tabs)/files')}
      />

      <PopularLanguagesSection
        languages={POPULAR_LANGUAGES}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
      />

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      ) : (
        <RecentSnippetsSection
          snippets={snippets}
          emptyTitle={hasActiveFilter ? 'No matching snippets' : 'No snippets yet'}
          emptyDescription={
            hasActiveFilter
              ? 'Try a different search query or clear the selected language filter.'
              : 'Tap Create Snippet above to save your first offline code snippet.'
          }
          onPressSnippet={(id) => router.push(`/snippets/${id}`)}
          onToggleFavorite={handleToggleFavorite}
          onResetFilter={hasActiveFilter ? handleResetFilter : undefined}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loadingBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  errorBox: {
    padding: spacing.md,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    ...typography.bodySecondary,
    color: colors.error,
  },
});
