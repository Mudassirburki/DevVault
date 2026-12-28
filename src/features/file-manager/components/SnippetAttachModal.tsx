import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Badge, Button, EmptyState } from '@/components';
import { getLanguageMeta } from '@/constants';
import {
  attachFileToSnippet,
  detachFileFromSnippet,
  getAllSnippets,
} from '@/database';
import { colors, radii, spacing, typography } from '@/theme';
import type { Snippet, VaultEntry } from '@/types';

export interface SnippetAttachModalProps {
  visible: boolean;
  entry: VaultEntry | null;
  onClose: () => void;
  onChanged: () => Promise<void> | void;
}

export function SnippetAttachModal({
  visible,
  entry,
  onClose,
  onChanged,
}: SnippetAttachModalProps) {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [attachedIds, setAttachedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible || !entry) return;
    setAttachedIds(entry.attachedSnippetIds);
    setLoading(true);
    getAllSnippets()
      .then((list) => setSnippets(list))
      .finally(() => setLoading(false));
  }, [visible, entry]);

  const toggleAttachment = async (snippetId: string) => {
    if (!entry) return;
    const isAttached = attachedIds.includes(snippetId);
    if (isAttached) {
      await detachFileFromSnippet(entry.id, snippetId);
      setAttachedIds((prev) => prev.filter((id) => id !== snippetId));
    } else {
      await attachFileToSnippet(entry.id, snippetId);
      setAttachedIds((prev) => [...prev, snippetId]);
    }
    await onChanged();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <Text style={typography.title}>Attach to Snippet</Text>
          {entry ? (
            <Text style={typography.caption} numberOfLines={1}>
              File: {entry.name}
            </Text>
          ) : null}

          {loading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="small" color={colors.accent} />
            </View>
          ) : snippets.length === 0 ? (
            <EmptyState
              title="No snippets found"
              description="Create a snippet first to attach files to it."
              iosIcon="doc.text"
              androidIcon="description"
              webIcon="description"
            />
          ) : (
            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
              {snippets.map((snippet) => {
                const attached = attachedIds.includes(snippet.id);
                const langMeta = getLanguageMeta(snippet.language);
                return (
                  <Pressable
                    key={snippet.id}
                    onPress={() => toggleAttachment(snippet.id)}
                    style={[
                      styles.snippetRow,
                      attached && styles.snippetRowAttached,
                    ]}>
                    <View style={styles.snippetInfo}>
                      <Text style={styles.snippetTitle} numberOfLines={1}>
                        {snippet.title}
                      </Text>
                      <Badge label={langMeta.label} dotColor={langMeta.color} />
                    </View>
                    <SymbolView
                      name={{
                        ios: attached ? 'checkmark.circle.fill' : 'circle',
                        android: attached ? 'check_circle' : 'radio_button_unchecked',
                        web: attached ? 'check_circle' : 'radio_button_unchecked',
                      }}
                      size={20}
                      tintColor={attached ? colors.accent : colors.textMuted}
                    />
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          <Button label="Done" variant="primary" onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    maxHeight: '75%',
  },
  centered: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  list: {
    maxHeight: 300,
  },
  snippetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    marginBottom: spacing.sm,
  },
  snippetRowAttached: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  snippetInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  snippetTitle: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    fontWeight: '600',
  },
});
