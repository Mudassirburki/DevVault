import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Badge, Button, Card, CodeBlock, EmptyState, ScreenContainer, SectionHeader } from '@/components';
import { getLanguageMeta } from '@/constants';
import {
  deleteSnippet,
  getFilesForSnippet,
  getSnippetById,
  toggleFavorite,
  type FileRecord,
} from '@/database';
import { ExportModal } from '@/features/export';
import { colors, radii, spacing, typography } from '@/theme';
import type { Snippet } from '@/types';
import { formatRelativeDate } from '@/utils/date';
import { formatBytes } from '@/utils/format';

export default function SnippetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const loadSnippet = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError('Invalid snippet ID.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [record, files] = await Promise.all([
        getSnippetById(id),
        getFilesForSnippet(id),
      ]);
      setSnippet(record);
      setAttachedFiles(files);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load snippet.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadSnippet();
    }, [loadSnippet])
  );

  const handleCopyCode = async () => {
    if (!snippet) return;
    await Clipboard.setStringAsync(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleToggleFavorite = async () => {
    if (!snippet) return;
    try {
      const updated = await toggleFavorite(snippet.id);
      if (updated) {
        setSnippet(updated);
      }
    } catch (err: unknown) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'Failed to update favorite status.'
      );
    }
  };

  const handleDelete = () => {
    if (!snippet) return;
    Alert.alert(
      'Delete Snippet',
      `Are you sure you want to delete "${snippet.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteSnippet(snippet.id);
              router.back();
            } catch (err: unknown) {
              setDeleting(false);
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Failed to delete snippet.'
              );
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </ScreenContainer>
    );
  }

  if (error || !snippet) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <EmptyState
          title={error ? 'Unable to load snippet' : 'Snippet not found'}
          description={error ?? 'This snippet may have been deleted.'}
          iosIcon="exclamationmark.triangle"
          androidIcon="error_outline"
          webIcon="error_outline"
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const langMeta = getLanguageMeta(snippet.language);

  return (
    <ScreenContainer>
      <Card style={styles.headerCard}>
        <View style={styles.titleRow}>
          <Text style={[typography.heading2, styles.title]}>{snippet.title}</Text>
          <Pressable
            onPress={handleToggleFavorite}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              snippet.isFavorite ? 'Remove from favorites' : 'Add to favorites'
            }
            style={styles.favoriteButton}>
            <SymbolView
              name={{
                ios: snippet.isFavorite ? 'star.fill' : 'star',
                android: snippet.isFavorite ? 'star' : 'star_outline',
                web: snippet.isFavorite ? 'star' : 'star_outline',
              }}
              size={22}
              tintColor={snippet.isFavorite ? colors.warning : colors.textMuted}
            />
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <Badge label={langMeta.label} dotColor={langMeta.color} />
          <Text style={typography.caption}>
            Updated {formatRelativeDate(snippet.updatedAt)}
          </Text>
        </View>

        {snippet.description ? (
          <Text style={typography.bodySecondary}>{snippet.description}</Text>
        ) : null}

        {snippet.tags.length > 0 ? (
          <View style={styles.tagsWrap}>
            {snippet.tags.map((tag) => (
              <Badge key={tag} label={`#${tag}`} variant="accent" />
            ))}
          </View>
        ) : null}
      </Card>

      <CodeBlock
        code={snippet.code}
        language={snippet.language}
        filename={`${snippet.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'snippet'}${langMeta.extension}`}
      />

      {attachedFiles.length > 0 ? (
        <View style={styles.attachedSection}>
          <SectionHeader title={`Attached Files (${attachedFiles.length})`} />
          <Card style={styles.attachedCard}>
            {attachedFiles.map((file) => (
              <View key={file.id} style={styles.attachedRow}>
                <Text style={typography.bodySecondary} numberOfLines={1}>
                  {file.name}
                </Text>
                <Text style={typography.caption}>{formatBytes(file.size)}</Text>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button
          label="AI Assistant"
          variant="primary"
          onPress={() => router.push(`/snippets/ai/${snippet.id}`)}
        />
        <View style={styles.secondaryActions}>
          <Button
            label={copied ? 'Copied' : 'Copy Code'}
            variant="secondary"
            onPress={handleCopyCode}
            style={styles.halfButton}
          />
          <Button
            label="Export & Share"
            variant="secondary"
            onPress={() => setExportOpen(true)}
            style={styles.halfButton}
          />
        </View>
        <View style={styles.secondaryActions}>
          <Button
            label="Edit"
            variant="secondary"
            onPress={() => router.push(`/snippets/edit/${snippet.id}`)}
            style={styles.halfButton}
          />
          <Button
            label="Delete"
            variant="secondary"
            loading={deleting}
            onPress={handleDelete}
            style={[styles.halfButton, styles.deleteButton]}
          />
        </View>
      </View>

      <ExportModal
        visible={exportOpen}
        snippet={snippet}
        onClose={() => setExportOpen(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCard: {
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  favoriteButton: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfButton: {
    flex: 1,
  },
  deleteButton: {
    borderColor: colors.error,
  },
  attachedSection: {
    gap: spacing.xs,
  },
  attachedCard: {
    gap: spacing.sm,
  },
  attachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
