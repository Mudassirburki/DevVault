import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  CodeBlock,
  EmptyState,
  ScreenContainer,
  SectionHeader,
} from '@/components';
import { getLanguageMeta } from '@/constants';
import { getSnippetById } from '@/database';
import { colors, radii, spacing, typography } from '@/theme';
import type { Snippet } from '@/types';

import {
  AIActionSelector,
  AIHistoryList,
  AIResponseCard,
} from './components';
import { useSnippetAI } from './hooks/useSnippetAI';

export interface AIAssistantScreenProps {
  snippetId: string;
}

export function AIAssistantScreen({ snippetId }: AIAssistantScreenProps) {
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loadingSnippet, setLoadingSnippet] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!snippetId) {
        if (mounted) {
          setLoadError('Invalid snippet ID.');
          setLoadingSnippet(false);
        }
        return;
      }
      try {
        const record = await getSnippetById(snippetId);
        if (mounted) {
          setSnippet(record);
        }
      } catch (err: unknown) {
        if (mounted) {
          setLoadError(
            err instanceof Error ? err.message : 'Failed to load snippet.'
          );
        }
      } finally {
        if (mounted) {
          setLoadingSnippet(false);
        }
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [snippetId]);

  const {
    selectedAction,
    setSelectedAction,
    generating,
    activeResponse,
    setActiveResponse,
    history,
    error,
    errorCode,
    generate,
    deleteHistoryItem,
  } = useSnippetAI(snippet);

  if (loadingSnippet) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </ScreenContainer>
    );
  }

  if (loadError || !snippet) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <EmptyState
          title="Snippet not found"
          description={loadError ?? 'Unable to load snippet for AI analysis.'}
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
  const needsCredentials =
    errorCode === 'MISSING_API_KEY' || errorCode === 'INVALID_API_KEY';

  return (
    <ScreenContainer>
      <View style={styles.section}>
        <SectionHeader title="Selected Snippet" />
        <Card style={styles.snippetCard}>
          <View style={styles.snippetHeader}>
            <Text style={typography.title} numberOfLines={1}>
              {snippet.title}
            </Text>
            <Badge label={langMeta.label} dotColor={langMeta.color} />
          </View>
          <CodeBlock
            code={snippet.code}
            language={snippet.language}
            filename={`${snippet.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'snippet'}${langMeta.extension}`}
            maxLines={5}
          />
        </Card>
      </View>

      <AIActionSelector
        selectedAction={selectedAction}
        disabled={generating}
        onSelect={setSelectedAction}
      />

      <Button
        label={generating ? 'Generating...' : 'Generate AI Analysis'}
        variant="primary"
        loading={generating}
        onPress={generate}
      />

      {error ? (
        <Card style={styles.errorCard}>
          <Text style={styles.errorTitle}>
            {errorCode === 'NETWORK_UNAVAILABLE'
              ? 'Network Unavailable'
              : 'AI Request Failed'}
          </Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <View style={styles.errorActions}>
            {needsCredentials ? (
              <Button
                label="Configure API Key"
                variant="primary"
                onPress={() => router.push('/(tabs)/settings')}
                style={styles.errorButton}
              />
            ) : (
              <Button
                label="Retry"
                variant="secondary"
                onPress={generate}
                style={styles.errorButton}
              />
            )}
          </View>
        </Card>
      ) : null}

      {activeResponse ? (
        <View style={styles.section}>
          <SectionHeader title="AI Response" />
          <AIResponseCard
            record={activeResponse}
            onRetry={generate}
            retrying={generating}
          />
        </View>
      ) : null}

      <AIHistoryList
        history={history}
        onSelectRecord={(record) => setActiveResponse(record)}
        onDeleteRecord={deleteHistoryItem}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: spacing.xs,
  },
  snippetCard: {
    gap: spacing.sm,
  },
  snippetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  errorCard: {
    borderColor: colors.error,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: radii.md,
    gap: spacing.sm,
  },
  errorTitle: {
    ...typography.title,
    color: colors.error,
    fontSize: 15,
  },
  errorMessage: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
  },
  errorActions: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  errorButton: {
    flex: 1,
  },
});
