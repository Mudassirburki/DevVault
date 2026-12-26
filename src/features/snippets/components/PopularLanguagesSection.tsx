import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SectionHeader } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { CodeLanguage } from '@/types';

import type { PopularLanguageItem } from '../types';

export interface PopularLanguagesSectionProps {
  languages: PopularLanguageItem[];
  selectedLanguage: CodeLanguage | null;
  onSelectLanguage: (language: CodeLanguage) => void;
}

export function PopularLanguagesSection({
  languages,
  selectedLanguage,
  onSelectLanguage,
}: PopularLanguagesSectionProps) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Popular Languages" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {languages.map((lang) => {
          const isSelected = selectedLanguage === lang.id;
          return (
            <Pressable
              key={lang.id}
              onPress={() => onSelectLanguage(lang.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.chip,
                isSelected && styles.chipSelected,
                pressed && styles.chipPressed,
              ]}>
              <View style={[styles.dot, { backgroundColor: lang.color }]} />
              <Text style={[styles.label, isSelected && styles.labelSelected]}>
                {lang.label}
              </Text>
              <Text style={styles.extension}>{lang.extension}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  scrollContent: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  chipPressed: {
    opacity: 0.85,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  label: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  labelSelected: {
    color: colors.accentLight,
  },
  extension: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
