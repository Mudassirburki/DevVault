import { SymbolView } from 'expo-symbols';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { VaultEntry } from '@/types';

export type FileOptionAction =
  | 'details'
  | 'rename'
  | 'copy'
  | 'move'
  | 'attach'
  | 'delete';

export interface FileOptionsModalProps {
  visible: boolean;
  entry: VaultEntry | null;
  onClose: () => void;
  onAction: (action: FileOptionAction, entry: VaultEntry) => void;
}

interface MenuOption {
  action: FileOptionAction;
  label: string;
  iosIcon: string;
  androidIcon: string;
  webIcon: string;
  destructive?: boolean;
  filesOnly?: boolean;
}

const MENU_OPTIONS: readonly MenuOption[] = [
  {
    action: 'details',
    label: 'Details',
    iosIcon: 'info.circle',
    androidIcon: 'info',
    webIcon: 'info',
  },
  {
    action: 'rename',
    label: 'Rename',
    iosIcon: 'pencil',
    androidIcon: 'edit',
    webIcon: 'edit',
  },
  {
    action: 'copy',
    label: 'Copy to Folder',
    iosIcon: 'doc.on.doc',
    androidIcon: 'content_copy',
    webIcon: 'content_copy',
    filesOnly: true,
  },
  {
    action: 'move',
    label: 'Move to Folder',
    iosIcon: 'folder',
    androidIcon: 'drive_file_move',
    webIcon: 'drive_file_move',
    filesOnly: true,
  },
  {
    action: 'attach',
    label: 'Attach to Snippet',
    iosIcon: 'link',
    androidIcon: 'link',
    webIcon: 'link',
    filesOnly: true,
  },
  {
    action: 'delete',
    label: 'Delete',
    iosIcon: 'trash',
    androidIcon: 'delete',
    webIcon: 'delete',
    destructive: true,
  },
];

export function FileOptionsModal({
  visible,
  entry,
  onClose,
  onAction,
}: FileOptionsModalProps) {
  if (!entry) {
    return null;
  }

  const availableOptions = MENU_OPTIONS.filter(
    (opt) => !(opt.filesOnly && entry.isDirectory)
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <Text style={typography.title} numberOfLines={1}>
            {entry.name}
          </Text>

          <View style={styles.list}>
            {availableOptions.map((opt) => (
              <Pressable
                key={opt.action}
                onPress={() => onAction(opt.action, entry)}
                style={({ pressed }) => [
                  styles.optionRow,
                  pressed && styles.optionPressed,
                ]}>
                <SymbolView
                  name={{
                    ios: opt.iosIcon as never,
                    android: opt.androidIcon as never,
                    web: opt.webIcon as never,
                  }}
                  size={18}
                  tintColor={opt.destructive ? colors.error : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.optionLabel,
                    opt.destructive && styles.destructiveLabel,
                  ]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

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
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  list: {
    gap: spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundElevated,
  },
  optionPressed: {
    opacity: 0.8,
  },
  optionLabel: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  destructiveLabel: {
    color: colors.error,
  },
});
