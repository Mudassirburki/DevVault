import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ScreenContainer } from '@/components';
import { createSnippet } from '@/database';
import { SnippetForm } from '@/features/snippets/components';
import { getAppPreferences } from '@/services/storage';
import { colors } from '@/theme';
import type { CodeLanguage, SnippetDraft } from '@/types';

export default function CreateSnippetScreen() {
  const [defaultLanguage, setDefaultLanguage] = useState<CodeLanguage>('typescript');
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getAppPreferences()
      .then((prefs) => {
        if (mounted) {
          setDefaultLanguage(prefs.defaultLanguage);
        }
      })
      .catch(() => {
        // Fallback to default language if preferences fail to load
      })
      .finally(() => {
        if (mounted) {
          setPrefsLoaded(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCreate = async (draft: SnippetDraft) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await createSnippet(draft);
      router.replace(`/snippets/${created.id}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to save snippet.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!prefsLoaded) {
    return (
      <ScreenContainer scrollable={false} contentStyle={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SnippetForm
        initialValues={{ language: defaultLanguage }}
        submitLabel="Save Snippet"
        submitting={submitting}
        serverError={error}
        onSubmit={handleCreate}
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
