import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Badge, Button, Card, ScreenContainer, SectionHeader } from '@/components';
import { APP_CONFIG, SUPPORTED_LANGUAGES } from '@/constants';
import { clearAllAIHistory, getAIHistoryCount } from '@/database';
import { AICredentialsCard } from '@/features/ai';
import { clearAppCacheDirectory } from '@/services/filesystem';
import {
  DEFAULT_PREFERENCES,
  getAppPreferences,
  setDefaultLanguagePreference,
  setThemePreference,
  type AppPreferences,
  type ThemePreference,
} from '@/services/storage';
import { colors, radii, spacing, typography } from '@/theme';
import type { CodeLanguage } from '@/types';

const THEME_OPTIONS: readonly { id: ThemePreference; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
] as const;

export function SettingsOverview() {
  const [prefs, setPrefs] = useState<AppPreferences>(DEFAULT_PREFERENCES);
  const [aiHistoryCount, setAiHistoryCount] = useState<number>(0);
  const [maintenanceMessage, setMaintenanceMessage] = useState<string | null>(null);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);

  const loadSettingsState = useCallback(async () => {
    try {
      const [loadedPrefs, historyCount] = await Promise.all([
        getAppPreferences(),
        getAIHistoryCount(),
      ]);
      setPrefs(loadedPrefs);
      setAiHistoryCount(historyCount);
    } catch {
      // Keep defaults on transient read failure
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSettingsState();
    }, [loadSettingsState])
  );

  const handleSelectTheme = async (theme: ThemePreference) => {
    const updated = await setThemePreference(theme);
    setPrefs(updated);
  };

  const handleSelectDefaultLanguage = async (language: CodeLanguage) => {
    const updated = await setDefaultLanguagePreference(language);
    setPrefs(updated);
  };

  const handleClearAIHistory = () => {
    Alert.alert(
      'Clear AI History',
      'Delete all saved AI explanations from SQLite? Your code snippets and files will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear History',
          style: 'destructive',
          onPress: async () => {
            setClearingHistory(true);
            setMaintenanceMessage(null);
            try {
              const removed = await clearAllAIHistory();
              setAiHistoryCount(0);
              setMaintenanceMessage(
                `Cleared ${removed} saved AI explanation${removed === 1 ? '' : 's'}.`
              );
            } catch (err: unknown) {
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Failed to clear AI history.'
              );
            } finally {
              setClearingHistory(false);
            }
          },
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear App Cache',
      'Remove temporary cached files? Your saved snippets, vault files, and API credentials will remain safe.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: () => {
            setClearingCache(true);
            setMaintenanceMessage(null);
            try {
              const { clearedItems } = clearAppCacheDirectory();
              setMaintenanceMessage(
                `Cleared ${clearedItems} temporary cache item${clearedItems === 1 ? '' : 's'}.`
              );
            } catch (err: unknown) {
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Failed to clear app cache.'
              );
            } finally {
              setClearingCache(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Preferences" />
      <Card style={styles.card}>
        <View style={styles.prefBlock}>
          <Text style={typography.label}>Theme Preference</Text>
          <View style={styles.chipRow}>
            {THEME_OPTIONS.map((option) => {
              const selected = prefs.theme === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => handleSelectTheme(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.chip, selected && styles.chipSelected]}>
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={typography.caption}>
            DevVault uses the dark developer palette by default.
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.prefBlock}>
          <Text style={typography.label}>Default Code Language</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalChips}>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const selected = prefs.defaultLanguage === lang.id;
              return (
                <Pressable
                  key={lang.id}
                  onPress={() => handleSelectDefaultLanguage(lang.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.chip, selected && styles.chipSelected]}>
                  <View style={[styles.dot, { backgroundColor: lang.color }]} />
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}>
                    {lang.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Card>

      <SectionHeader title="AI Configuration" />
      <AICredentialsCard />

      <SectionHeader title="Storage & Maintenance" />
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={typography.body}>Saved AI History</Text>
            <Text style={typography.caption}>
              {aiHistoryCount} explanation{aiHistoryCount === 1 ? '' : 's'} stored locally
            </Text>
          </View>
          <Button
            label="Clear"
            variant="secondary"
            loading={clearingHistory}
            disabled={aiHistoryCount === 0 || clearingHistory}
            onPress={handleClearAIHistory}
            style={styles.compactButton}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={typography.body}>Temporary App Cache</Text>
            <Text style={typography.caption}>
              Safe cleanup — keeps snippets & vault files
            </Text>
          </View>
          <Button
            label="Clear"
            variant="secondary"
            loading={clearingCache}
            onPress={handleClearCache}
            style={styles.compactButton}
          />
        </View>

        {maintenanceMessage ? (
          <Text style={styles.successText}>{maintenanceMessage}</Text>
        ) : null}
      </Card>

      <SectionHeader title="Privacy & Data Storage" />
      <Card style={styles.card}>
        <Text style={typography.bodySecondary}>
          Snippets, tags, file metadata, and AI explanation history are stored locally
          on your device in SQLite. Imported and exported files live in the app-managed
          document vault. AI API keys are encrypted with Expo SecureStore and are
          never logged or displayed in full. Code is only sent externally when you
          explicitly run an AI Assistant action.
        </Text>
      </Card>

      <SectionHeader title="About & Credits" />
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
          <Text style={typography.body}>Platform</Text>
          <Text style={typography.bodySecondary}>Expo SDK 58 • React Native</Text>
        </View>
        <View style={styles.divider} />
        <Text style={typography.caption}>
          DevVault — Local-first developer snippet, file, and AI assistant vault.
        </Text>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  prefBlock: {
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  horizontalChips: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  chipText: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: colors.accentLight,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  compactButton: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  successText: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
  },
});
