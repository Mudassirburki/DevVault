import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { Card, SectionHeader } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';

export interface QuickActionsProps {
  onCreateSnippet: () => void;
  onBrowseFiles: () => void;
}

export function QuickActions({ onCreateSnippet, onBrowseFiles }: QuickActionsProps) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Quick Actions" />
      <View style={styles.row}>
        <Card
          onPress={onCreateSnippet}
          accessibilityLabel="Create Snippet"
          style={[styles.actionCard, styles.primaryAction]}>
          <View style={[styles.iconBox, styles.primaryIconBox]}>
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              size={20}
              tintColor={colors.textPrimary}
            />
          </View>
          <View style={styles.textGroup}>
            <Text style={styles.actionTitle}>Create Snippet</Text>
            <Text style={styles.actionSubtitle}>Save new code</Text>
          </View>
        </Card>

        <Card
          onPress={onBrowseFiles}
          accessibilityLabel="Browse Files"
          style={styles.actionCard}>
          <View style={styles.iconBox}>
            <SymbolView
              name={{ ios: 'folder.fill', android: 'folder', web: 'folder' }}
              size={18}
              tintColor={colors.accentLight}
            />
          </View>
          <View style={styles.textGroup}>
            <Text style={styles.actionTitle}>Browse Files</Text>
            <Text style={styles.actionSubtitle}>Open workspace</Text>
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionCard: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  primaryAction: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryIconBox: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  textGroup: {
    gap: 2,
  },
  actionTitle: {
    ...typography.title,
    fontSize: 15,
    lineHeight: 20,
  },
  actionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
