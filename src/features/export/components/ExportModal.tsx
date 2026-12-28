import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { Snippet } from '@/types';

import { exportAndShareSnippet, exportSnippetLocally } from '../exportService';
import { EXPORT_FORMAT_OPTIONS } from '../formatters';
import type { ExportFormat } from '../types';

export interface ExportModalProps {
  visible: boolean;
  snippet: Snippet | null;
  onClose: () => void;
}

export function ExportModal({ visible, snippet, onClose }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('txt');
  const [busyMode, setBusyMode] = useState<'save' | 'share' | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setSelectedFormat('txt');
      setBusyMode(null);
      setSuccessMessage(null);
      setErrorMessage(null);
    }
  }, [visible]);

  if (!snippet) {
    return null;
  }

  const handleSaveLocally = async () => {
    setBusyMode('save');
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      const saved = await exportSnippetLocally(snippet, selectedFormat);
      setSuccessMessage(`Saved to /${saved.relativePath}`);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export snippet.'
      );
    } finally {
      setBusyMode(null);
    }
  };

  const handleSaveAndShare = async () => {
    setBusyMode('share');
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      const saved = await exportAndShareSnippet(snippet, selectedFormat);
      setSuccessMessage(`Exported and shared ${saved.name}`);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to share snippet.'
      );
    } finally {
      setBusyMode(null);
    }
  };

  const isBusy = busyMode !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.header}>
            <Text style={typography.title}>Export & Share</Text>
            <Text style={typography.caption} numberOfLines={1}>
              {snippet.title}
            </Text>
          </View>

          <View style={styles.formatsList}>
            {EXPORT_FORMAT_OPTIONS.map((option) => {
              const selected = selectedFormat === option.format;
              return (
                <Pressable
                  key={option.format}
                  onPress={() => setSelectedFormat(option.format)}
                  disabled={isBusy}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.formatCard,
                    selected && styles.formatCardSelected,
                  ]}>
                  <View style={styles.formatInfo}>
                    <Text
                      style={[
                        styles.formatTitle,
                        selected && styles.formatTitleSelected,
                      ]}>
                      {option.label}
                    </Text>
                    <Text style={typography.caption}>{option.description}</Text>
                  </View>
                  <SymbolView
                    name={{
                      ios: selected ? 'checkmark.circle.fill' : 'circle',
                      android: selected ? 'check_circle' : 'radio_button_unchecked',
                      web: selected ? 'check_circle' : 'radio_button_unchecked',
                    }}
                    size={20}
                    tintColor={selected ? colors.accent : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>

          {successMessage ? (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <Button
              label="Save Locally"
              variant="secondary"
              loading={busyMode === 'save'}
              disabled={isBusy && busyMode !== 'save'}
              onPress={handleSaveLocally}
              style={styles.halfButton}
            />
            <Button
              label="Save & Share"
              variant="primary"
              loading={busyMode === 'share'}
              disabled={isBusy && busyMode !== 'share'}
              onPress={handleSaveAndShare}
              style={styles.halfButton}
            />
          </View>

          <Button label="Close" variant="ghost" onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    gap: 2,
  },
  formatsList: {
    gap: spacing.sm,
  },
  formatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
  },
  formatCardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  formatInfo: {
    flex: 1,
    gap: 2,
  },
  formatTitle: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  formatTitleSelected: {
    color: colors.accentLight,
  },
  successBanner: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  successText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: {
    color: colors.error,
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfButton: {
    flex: 1,
  },
});
