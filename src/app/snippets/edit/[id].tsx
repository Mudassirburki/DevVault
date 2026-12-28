import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { EmptyState, ScreenContainer } from '@/components';
import { getSnippetById, updateSnippet } from '@/database';
import { SnippetForm } from '@/features/snippets/components';
import { colors } from '@/theme';
import type { Snippet, SnippetDraft } from '@/types';

export default function EditSnippetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!id) {
        if (mounted) {
          setError('Invalid snippet ID.');
          setLoading(false);
        }
        return;
      }

      try {
        const record = await getSnippetById(id);
        if (mounted) {
          setSnippet(record);
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load snippet.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleUpdate = async (draft: SnippetDraft) => {
    if (!id) return;
    setSubmitting(true);
    setError(null);
    try {
      await updateSnippet(id, draft);
      router.back();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update snippet.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </ScreenContainer>
    );
  }

  if (!snippet) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <EmptyState
          title="Snippet not found"
          description={error ?? 'Unable to load this snippet for editing.'}
          iosIcon="exclamationmark.triangle"
          androidIcon="error_outline"
          webIcon="error_outline"
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SnippetForm
        initialValues={{
          title: snippet.title,
          language: snippet.language,
          code: snippet.code,
          description: snippet.description,
          tags: snippet.tags,
        }}
        submitLabel="Update Snippet"
        submitting={submitting}
        serverError={error}
        onSubmit={handleUpdate}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
