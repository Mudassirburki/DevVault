import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontSizes, radii, spacing } from '@/theme';

export type BadgeVariant = 'accent' | 'neutral' | 'success' | 'warning';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  dotColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, variant = 'neutral', dotColor, style }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant], style]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <Text style={[styles.text, variant === 'accent' && styles.accentText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    gap: spacing.xs,
  },
  accent: {
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  neutral: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  success: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: colors.success,
  },
  warning: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: colors.warning,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
  },
  text: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  accentText: {
    color: colors.accentLight,
  },
});
