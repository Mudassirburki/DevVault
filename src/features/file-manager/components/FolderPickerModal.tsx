import { SymbolView } from 'expo-symbols';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components';
import type { FolderOption } from '@/services/filesystem';
import { colors, radii, spacing, typography } from '@/theme';

export interface FolderPickerModalProps {
  visible: boolean;
  title: string;
  folders: FolderOption[];
  onClose: () => void;
  onSelectFolder: (relativePath: string) => void;
}

export function FolderPickerModal({
  visible,
  title,
  folders,
  onClose,
  onSelectFolder,
}: FolderPickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <Text style={typography.title}>{title}</Text>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {folders.map((folder) => (
              <Pressable
                key={folder.relativePath || '__root__'}
                onPress={() => onSelectFolder(folder.relativePath)}
                style={({ pressed }) => [
                  styles.folderRow,
                  pressed && styles.folderRowPressed,
                ]}>
                <SymbolView
                  name={{ ios: 'folder.fill', android: 'folder', web: 'folder' }}
                  size={18}
                  tintColor={colors.warning}
                />
                <Text style={styles.folderLabel} numberOfLines={1}>
                  {folder.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Button label="Cancel" variant="secondary" onPress={onClose} />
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
    maxHeight: '70%',
  },
  list: {
    maxHeight: 280,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    marginBottom: spacing.sm,
  },
  folderRowPressed: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  folderLabel: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    flex: 1,
  },
});
