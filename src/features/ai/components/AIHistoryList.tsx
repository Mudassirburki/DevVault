import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Card, EmptyState, SectionHeader } from '@/components';
import type { AIExplanationRecord } from '@/database';
import { colors, spacing, typography } from '@/theme';
import { formatRelativeDate } from '@/utils/date';

import { AI_ACTIONS } from '../types';

export interface AIHistoryListProps {
  history: AIExplanationRecord[];
  onSelectRecord: (record: AIExplanationRecord) => void;
  onDeleteRecord: (id: string) => Promise<void> | void;
}

export function AIHistoryList({
  history,
  onSelectRecord,
  onDeleteRecord,
}: AIHistoryListProps) {
  const confirmDelete = (record: AIExplanationRecord) => {
    Alert.alert(
      'Delete Explanation',
      'Remove this saved AI explanation from offline history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteRecord(record.id),
        },
      ]
    );
  };

  return (
    <View style={styles.section}>
      <SectionHeader title={`Offline History (${history.length})`} />

      {history.length === 0 ? (
        <EmptyState
          title="No saved explanations yet"
          description="Generated AI responses are saved in SQLite so you can read them offline anytime."
          iosIcon="clock"
          androidIcon="history"
          webIcon="history"
        />
      ) : (
        <View style={styles.list}>
          {history.map((item) => {
            const actionLabel =
              AI_ACTIONS.find((a) => a.id === item.action)?.label ?? item.action;
            return (
              <Card
                key={item.id}
                onPress={() => onSelectRecord(item)}
                style={styles.card}>
                <View style={styles.rowHeader}>
                  <View style={styles.meta}>
                    <Badge label={actionLabel} variant="neutral" />
                    <Text style={typography.caption}>
                      {formatRelativeDate(item.createdAt)}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => confirmDelete(item)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Delete saved explanation">
                    <SymbolView
                      name={{
                        ios: 'trash',
                        android: 'delete',
                        web: 'delete',
                      }}
                      size={16}
                      tintColor={colors.textMuted}
                    />
                  </Pressable>
                </View>

                <Text style={styles.preview} numberOfLines={3}>
                  {item.response}
                </Text>
              </Card>
            );
          })}
        </View>
      )}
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
  card: {
    gap: spacing.sm,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  preview: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
  },
});
