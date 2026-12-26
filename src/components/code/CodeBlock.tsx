import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { getLanguageMeta } from '@/constants';
import { colors, radii, spacing, typography } from '@/theme';
import type { CodeLanguage } from '@/types';

import { Badge } from '../ui/Badge';

export interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  filename?: string;
  maxLines?: number;
  style?: StyleProp<ViewStyle>;
}

export function CodeBlock({
  code,
  language = 'typescript',
  filename,
  maxLines,
  style,
}: CodeBlockProps) {
  const meta = getLanguageMeta(language);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.filename} numberOfLines={1}>
          {filename ?? `snippet${meta.extension}`}
        </Text>
        <Badge label={meta.label} dotColor={meta.color} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.codeScrollContent}>
        <Text style={[typography.code, styles.codeText]} numberOfLines={maxLines} selectable>
          {code}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  filename: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  codeScrollContent: {
    padding: spacing.md,
  },
  codeText: {
    color: colors.textPrimary,
  },
});
