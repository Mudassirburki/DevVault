import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Card } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { VaultEntry } from '@/types';
import { formatRelativeDate } from '@/utils/date';
import { formatBytes } from '@/utils/format';

import { FileIcon } from './FileIcon';

export interface FileEntryRowProps {
  entry: VaultEntry;
  onPress: (entry: VaultEntry) => void;
  onOpenOptions: (entry: VaultEntry) => void;
}

export function FileEntryRow({
  entry,
  onPress,
  onOpenOptions,
}: FileEntryRowProps) {
  const extLabel = entry.isDirectory
    ? 'FOLDER'
    : entry.extension
      ? entry.extension.replace('.', '').toUpperCase()
      : 'FILE';

  const metaLine = entry.isDirectory
    ? `Modified ${formatRelativeDate(entry.updatedAt)}`
    : `${formatBytes(entry.size)} • ${formatRelativeDate(entry.updatedAt)}`;

  return (
    <Card
      onPress={() => onPress(entry)}
      accessibilityLabel={`Open ${entry.name}`}
      style={styles.card}>
      <View style={styles.row}>
        <FileIcon isDirectory={entry.isDirectory} extension={entry.extension} />

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {entry.name}
          </Text>
          <View style={styles.metaRow}>
            <Badge label={extLabel} variant="neutral" />
            {entry.attachedSnippetIds.length > 0 ? (
              <Badge
                label={`${entry.attachedSnippetIds.length} snippet${
                  entry.attachedSnippetIds.length > 1 ? 's' : ''
                }`}
                variant="accent"
              />
            ) : null}
            <Text style={styles.metaText} numberOfLines={1}>
              {metaLine}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => onOpenOptions(entry)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Options for ${entry.name}`}
          style={({ pressed }) => [
            styles.menuButton,
            pressed && styles.menuButtonPressed,
          ]}>
          <SymbolView
            name={{
              ios: 'ellipsis',
              android: 'more_vert',
              web: 'more_vert',
            }}
            size={18}
            tintColor={colors.textSecondary}
          />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.title,
    fontSize: 15,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  metaText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuButtonPressed: {
    opacity: 0.8,
    borderColor: colors.borderFocus,
  },
});
