import { router } from 'expo-router';
import { useState } from 'react';

import { ScreenContainer } from '@/components';
import { createSnippet } from '@/database';
import { SnippetForm } from '@/features/snippets/components';
import type { SnippetDraft } from '@/types';

export default function CreateSnippetScreen() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <ScreenContainer>
      <SnippetForm
        submitLabel="Save Snippet"
        submitting={submitting}
        serverError={error}
        onSubmit={handleCreate}
      />
    </ScreenContainer>
  );
}
