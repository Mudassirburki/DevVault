import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { APP_CONFIG } from '@/constants';
import { colors, radii, spacing, typography } from '@/theme';

export interface DashboardHeaderProps {
  onPressSettings: () => void;
}

export function DashboardHeader({ onPressSettings }: DashboardHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.logoBadge}>
          <SymbolView
            name={{
              ios: 'chevron.left.forwardslash.chevron.right',
              android: 'code',
              web: 'code',
            }}
            size={20}
            tintColor={colors.textPrimary}
          />
        </View>
        <View style={styles.titleGroup}>
          <Text style={typography.heading2}>{APP_CONFIG.name}</Text>
          <Text style={typography.bodySecondary}>Welcome back, Developer</Text>
        </View>
      </View>

      <Pressable
        onPress={onPressSettings}
        accessibilityRole="button"
        accessibilityLabel="Open Settings"
        hitSlop={8}
        style={({ pressed }) => [styles.settingsButton, pressed && styles.settingsPressed]}>
        <SymbolView
          name={{
            ios: 'gearshape.fill',
            android: 'settings',
            web: 'settings',
          }}
          size={20}
          tintColor={colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleGroup: {
    flex: 1,
    gap: 2,
  },
  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsPressed: {
    backgroundColor: colors.surfacePressed,
    borderColor: colors.borderFocus,
  },
});
