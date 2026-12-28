import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SectionHeader } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';

import { AI_ACTIONS, type AIAction } from '../types';

export interface AIActionSelectorProps {
  selectedAction: AIAction;
  disabled?: boolean;
  onSelect: (action: AIAction) => void;
}

export function AIActionSelector({
  selectedAction,
  disabled = false,
  onSelect,
}: AIActionSelectorProps) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Select AI Action" />
      <View style={styles.list}>
        {AI_ACTIONS.map((item) => {
          const selected = item.id === selectedAction;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSelect(item.id)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[
                styles.optionCard,
                selected && styles.optionCardSelected,
              ]}>
              <View
                style={[styles.iconBox, selected && styles.iconBoxSelected]}>
                <SymbolView
                  name={{
                    ios: item.iosIcon as never,
                    android: item.androidIcon as never,
                    web: item.webIcon as never,
                  }}
                  size={18}
                  tintColor={selected ? colors.textPrimary : colors.accentLight}
                />
              </View>
              <View style={styles.textGroup}>
                <Text
                  style={[
                    styles.label,
                    selected && styles.labelSelected,
                  ]}>
                  {item.label}
                </Text>
                <Text style={typography.caption}>{item.description}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  list: {
    gap: spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  optionCardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: colors.accent,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  labelSelected: {
    color: colors.accentLight,
  },
});
