import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer, SearchInput } from '@/components';
import { searchSnippets, toggleFavorite } from '@/database';
import { RecentSnippetsSection } from '@/features/snippets/components';
import { useDebounce } from '@/hooks/useDebounce';
import { colors, spacing, typography } from '@/theme';
import type { Snippet } from '@/types';

export function FavoritesOverview() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);
  const [favorites, setFavorites] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    setError(null);
    try {
      const records = await searchSnippets(debouncedQuery, {
        favoritesOnly: true,
      });
      setFavorites(records);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load favorites.');
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  const handleToggleFavorite = async (snippetId: string) => {
    try {
      await toggleFavorite(snippetId);
      await loadFavorites();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update favorite.');
    }
  };

  return (
    <ScreenContainer>
      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search favorite snippets..."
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
          title="Pinned Snippets"
          snippets={favorites}
          emptyTitle={query.trim() ? 'No matching favorites' : 'No favorites yet'}
          emptyDescription={
            query.trim()
              ? 'Try another search term to find a starred snippet.'
              : 'Star your most-used code snippets to access them instantly from this tab.'
          }
          onPressSnippet={(id) => router.push(`/snippets/${id}`)}
          onToggleFavorite={handleToggleFavorite}
          onResetFilter={query.trim() ? () => setQuery('') : undefined}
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
