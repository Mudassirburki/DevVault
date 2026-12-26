import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CodeBlock, EmptyState, SectionHeader } from '@/components';
import { getLanguageMeta } from '@/constants';
import { colors, spacing, typography } from '@/theme';

import type { RecentSnippetPreview } from '../types';

export interface RecentSnippetsSectionProps {
  snippets: RecentSnippetPreview[];
  onPressSnippet: (snippetId: string) => void;
  onToggleFavorite: (snippetId: string) => void;
  onResetFilter?: () => void;
}

export function RecentSnippetsSection({
  snippets,
  onPressSnippet,
  onToggleFavorite,
  onResetFilter,
}: RecentSnippetsSectionProps) {
  return (
    <View style={styles.section}>
      <SectionHeader
        title="Recent Snippets"
        actionLabel={onResetFilter ? 'Show all' : undefined}
        onActionPress={onResetFilter}
      />

      {snippets.length === 0 ? (
        <EmptyState
          title="No matching snippets"
          description="Try a different search query or clear the selected language filter."
          iosIcon="magnifyingglass"
          androidIcon="search"
          webIcon="search"
          actionLabel={onResetFilter ? 'Reset filter' : undefined}
          onAction={onResetFilter}
        />
      ) : (
        <View style={styles.list}>
          {snippets.map((snippet) => {
            const langMeta = getLanguageMeta(snippet.language);
            return (
              <Card
                key={snippet.id}
                onPress={() => onPressSnippet(snippet.id)}
                accessibilityLabel={`Open ${snippet.title}`}
                style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.titleBlock}>
                    <Text style={typography.title} numberOfLines={1}>
                      {snippet.title}
                    </Text>
                    <View style={styles.metaRow}>
                      <Badge label={langMeta.label} dotColor={langMeta.color} />
                      <Text style={styles.dateText}>Updated {snippet.updatedLabel}</Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => onToggleFavorite(snippet.id)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={
                      snippet.isFavorite ? 'Remove from favorites' : 'Add to favorites'
                    }>
                    <SymbolView
                      name={{
                        ios: snippet.isFavorite ? 'star.fill' : 'star',
                        android: snippet.isFavorite ? 'star' : 'star_outline',
                        web: snippet.isFavorite ? 'star' : 'star_outline',
                      }}
                      size={20}
                      tintColor={snippet.isFavorite ? colors.warning : colors.textMuted}
                    />
                  </Pressable>
                </View>

                <CodeBlock
                  code={snippet.code}
                  language={snippet.language}
                  filename={snippet.filename}
                  maxLines={4}
                />
              </Card>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titleBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  dateText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
