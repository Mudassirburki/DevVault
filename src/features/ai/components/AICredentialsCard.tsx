import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { Badge, Button, Card } from '@/components';
import { testAIConnection } from '@/services/ai';
import { colors, fontSizes, radii, spacing, typography } from '@/theme';

import { useAICredentials } from '../hooks/useAICredentials';

export function AICredentialsCard() {
  const { config, loading, saving, error, saveKey, removeKey } = useAICredentials();
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [modelInput, setModelInput] = useState(config.model);
  const [testing, setTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setModelInput(config.model);
  }, [config.model]);

  const handleSave = async () => {
    setFeedback(null);
    setTestError(null);
    try {
      await saveKey(apiKeyInput, modelInput || config.model);
      setApiKeyInput('');
      setFeedback('Gemini API credentials saved securely.');
    } catch {
      // Error state is handled by useAICredentials
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    setTestError(null);
    try {
      const result = await testAIConnection(
        apiKeyInput || undefined,
        modelInput || config.model
      );
      setFeedback(`Connection verified with ${result.model}.`);
    } catch (err: unknown) {
      setTestError(
        err instanceof Error ? err.message : 'Failed to verify Gemini API key.'
      );
    } finally {
      setTesting(false);
    }
  };

  const handleRemove = () => {
    Alert.alert(
      'Remove Gemini API Key',
      'Are you sure you want to remove the stored Gemini API key from SecureStore?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setFeedback(null);
            setTestError(null);
            await removeKey();
            setFeedback('Gemini API credentials removed.');
          },
        },
      ]
    );
  };

  const displayError = testError ?? error;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={typography.title}>AI Provider (Google Gemini)</Text>
        <Badge
          label={loading ? 'Checking...' : config.hasKey ? 'Configured' : 'Not Set'}
          variant={config.hasKey ? 'success' : 'warning'}
        />
      </View>

      {config.hasKey && config.maskedKey ? (
        <View style={styles.storedBox}>
          <Text style={typography.caption}>Stored Key</Text>
          <Text style={styles.maskedText}>{config.maskedKey}</Text>
        </View>
      ) : null}

      <View style={styles.field}>
        <Text style={typography.label}>
          {config.hasKey ? 'Replace Gemini API Key' : 'Gemini API Key'}
        </Text>
        <TextInput
          value={apiKeyInput}
          onChangeText={(text) => {
            setApiKeyInput(text);
            if (feedback) setFeedback(null);
            if (testError) setTestError(null);
          }}
          placeholder="Paste your Gemini API key..."
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Model ID</Text>
        <TextInput
          value={modelInput}
          onChangeText={setModelInput}
          placeholder="gemini-3.1-flash-lite"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
      </View>

      {displayError ? <Text style={styles.errorText}>{displayError}</Text> : null}
      {feedback ? <Text style={styles.successText}>{feedback}</Text> : null}

      <View style={styles.actions}>
        <Button
          label={config.hasKey ? 'Update Key' : 'Save Key'}
          variant="primary"
          loading={saving}
          disabled={testing}
          onPress={handleSave}
          style={styles.flexButton}
        />
        <Button
          label="Test Key"
          variant="secondary"
          loading={testing}
          disabled={saving || (!config.hasKey && apiKeyInput.trim().length === 0)}
          onPress={handleTest}
          style={styles.flexButton}
        />
      </View>

      {config.hasKey ? (
        <Button
          label="Remove Key"
          variant="secondary"
          disabled={saving || testing}
          onPress={handleRemove}
          style={styles.removeButton}
        />
      ) : null}

      <Text style={styles.securityNote}>
        Prototype limitation: SecureStore encrypts credentials at rest, but an
        attacker with runtime access could still inspect an on-device key. Use a
        backend proxy in production.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  storedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  maskedText: {
    ...typography.code,
    color: colors.accentLight,
  },
  field: {
    gap: spacing.xs,
  },
  input: {
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    fontSize: fontSizes.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  removeButton: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  successText: {
    color: colors.success,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  securityNote: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 17,
  },
});
