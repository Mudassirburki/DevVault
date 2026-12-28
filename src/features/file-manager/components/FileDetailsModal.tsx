import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { VaultEntry } from '@/types';
import { formatRelativeDate } from '@/utils/date';
import { formatBytes } from '@/utils/format';

import { isImageExtension } from './FileIcon';

export interface FileDetailsModalProps {
  visible: boolean;
  entry: VaultEntry | null;
  onClose: () => void;
}

export function FileDetailsModal({
  visible,
  entry,
  onClose,
}: FileDetailsModalProps) {
  if (!entry) {
    return null;
  }

  const showImagePreview = !entry.isDirectory && isImageExtension(entry.extension);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <Text style={typography.title} numberOfLines={2}>
            {entry.name}
          </Text>

          {showImagePreview ? (
            <Image
              source={{ uri: entry.uri }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          ) : null}

          <View style={styles.rows}>
            <View style={styles.detailRow}>
              <Text style={typography.caption}>Type</Text>
              <Text style={typography.bodySecondary}>
                {entry.isDirectory
                  ? 'Folder'
                  : entry.extension || entry.mimeType || 'File'}
              </Text>
            </View>
            {!entry.isDirectory ? (
              <View style={styles.detailRow}>
                <Text style={typography.caption}>Size</Text>
                <Text style={typography.bodySecondary}>{formatBytes(entry.size)}</Text>
              </View>
            ) : null}
            <View style={styles.detailRow}>
              <Text style={typography.caption}>Path</Text>
              <Text style={typography.bodySecondary} numberOfLines={1}>
                /{entry.relativePath}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={typography.caption}>Modified</Text>
              <Text style={typography.bodySecondary}>
                {formatRelativeDate(entry.updatedAt)}
              </Text>
            </View>
            {!entry.isDirectory ? (
              <View style={styles.detailRow}>
                <Text style={typography.caption}>Attached Snippets</Text>
                <Text style={typography.bodySecondary}>
                  {entry.attachedSnippetIds.length}
                </Text>
              </View>
            ) : null}
          </View>

          <Button label="Close" variant="secondary" onPress={onClose} />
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
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundElevated,
  },
  rows: {
    gap: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
