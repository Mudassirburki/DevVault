import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, ScreenContainer, SectionHeader } from '@/components';
import { APP_CONFIG } from '@/constants';
import { colors, spacing, typography } from '@/theme';

export function SettingsOverview() {
  return (
    <ScreenContainer>
      <SectionHeader title="Application" />
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={typography.body}>App Name</Text>
          <Text style={typography.bodySecondary}>{APP_CONFIG.name}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={typography.body}>Version</Text>
          <Badge label={`v${APP_CONFIG.version}`} variant="accent" />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={typography.body}>Theme</Text>
          <Text style={typography.bodySecondary}>Dark Developer</Text>
        </View>
      </Card>

      <SectionHeader title="Upcoming Modules" />
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={typography.body}>Local SQLite Vault</Text>
          <Badge label="Planned" variant="neutral" />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={typography.body}>AI Snippet Assistant</Text>
          <Badge label="Planned" variant="neutral" />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={typography.body}>File & Export Manager</Text>
          <Badge label="Planned" variant="neutral" />
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
});
