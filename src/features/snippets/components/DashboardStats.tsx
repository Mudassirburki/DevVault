import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';

import type { DashboardStatItem } from '../types';

export interface DashboardStatsProps {
  stats: DashboardStatItem[];
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <View style={styles.row}>
      {stats.map((item) => (
        <Card key={item.id} style={styles.statCard}>
          <View style={styles.iconContainer}>
            <SymbolView
              name={{
                ios: item.iosIcon as never,
                android: item.androidIcon as never,
                web: item.webIcon as never,
              }}
              size={16}
              tintColor={colors.accentLight}
            />
          </View>
          <Text style={styles.value} numberOfLines={1}>
            {item.value}
          </Text>
          <Text style={styles.label} numberOfLines={2}>
            {item.label}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  iconContainer: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.heading2,
    fontSize: 20,
    lineHeight: 26,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
