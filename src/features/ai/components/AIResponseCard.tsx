import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card } from '@/components';
import type { AIExplanationRecord } from '@/database';
import { colors, spacing, typography } from '@/theme';
import { formatRelativeDate } from '@/utils/date';

import { AI_ACTIONS } from '../types';

export interface AIResponseCardProps {
  record: AIExplanationRecord;
  onRetry: () => void;
  retrying?: boolean;
}

export function AIResponseCard({
  record,
  onRetry,
  retrying = false,
}: AIResponseCardProps) {
  const [copied, setCopied] = useState(false);

  const actionMeta =
    AI_ACTIONS.find((item) => item.id === record.action)?.label ?? record.action;

  const handleCopy = async () => {
    await Clipboard.setStringAsync(record.response);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Badge label={actionMeta} variant="accent" />
        <Text style={typography.caption}>
          {formatRelativeDate(record.createdAt)}
        </Text>
      </View>

      <Text style={styles.responseText} selectable>
        {record.response}
      </Text>

      <View style={styles.actions}>
        <Button
          label={copied ? 'Copied' : 'Copy Response'}
          variant="secondary"
          onPress={handleCopy}
          style={styles.halfButton}
        />
        <Button
          label="Retry"
          variant="ghost"
          loading={retrying}
          onPress={onRetry}
          style={styles.halfButton}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  responseText: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfButton: {
    flex: 1,
  },
});
