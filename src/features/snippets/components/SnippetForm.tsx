import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components';
import { SUPPORTED_LANGUAGES } from '@/constants';
import { colors, fontFamilies, fontSizes, radii, spacing, typography } from '@/theme';
import type { CodeLanguage, SnippetDraft } from '@/types';

import {
  hasValidationErrors,
  validateSnippetDraft,
  type SnippetValidationErrors,
} from '../schemas/snippetValidation';

export interface SnippetFormProps {
  initialValues?: Partial<SnippetDraft>;
  submitLabel: string;
  submitting?: boolean;
  serverError?: string | null;
  onSubmit: (draft: SnippetDraft) => Promise<void> | void;
}

export function SnippetForm({
  initialValues,
  submitLabel,
  submitting = false,
  serverError = null,
  onSubmit,
}: SnippetFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [language, setLanguage] = useState<CodeLanguage>(
    initialValues?.language ?? 'typescript'
  );
  const [code, setCode] = useState(initialValues?.code ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [tags, setTags] = useState<string[]>(initialValues?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<SnippetValidationErrors>({});

  const addTagFromInput = () => {
    const clean = tagInput.trim().toLowerCase();
    if (!clean) {
      setTagInput('');
      return;
    }
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  };

  const handleSubmit = async () => {
    const pendingTag = tagInput.trim().toLowerCase();
    const finalTags =
      pendingTag.length > 0 && !tags.includes(pendingTag)
        ? [...tags, pendingTag]
        : tags;

    if (pendingTag.length > 0) {
      setTags(finalTags);
      setTagInput('');
    }

    const draft: SnippetDraft = {
      title,
      language,
      code,
      description,
      tags: finalTags,
    };

    const validation = validateSnippetDraft(draft);
    setErrors(validation);
    if (hasValidationErrors(validation)) {
      return;
    }

    await onSubmit(draft);
  };

  return (
    <View style={styles.container}>
      {serverError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{serverError}</Text>
        </View>
      ) : null}

      <View style={styles.field}>
        <Text style={typography.label}>Title *</Text>
        <TextInput
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          placeholder="e.g. Debounce Hook"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, errors.title ? styles.inputError : null]}
          maxLength={120}
        />
        {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Programming Language *</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.languageRow}>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const selected = language === lang.id;
            return (
              <Pressable
                key={lang.id}
                onPress={() => setLanguage(lang.id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[styles.langChip, selected && styles.langChipSelected]}>
                <View style={[styles.langDot, { backgroundColor: lang.color }]} />
                <Text
                  style={[
                    styles.langLabel,
                    selected && styles.langLabelSelected,
                  ]}>
                  {lang.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Code Content *</Text>
        <TextInput
          value={code}
          onChangeText={(text) => {
            setCode(text);
            if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
          }}
          placeholder="Paste or write your code snippet here..."
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            styles.codeInput,
            errors.code ? styles.inputError : null,
          ]}
        />
        {errors.code ? <Text style={styles.errorText}>{errors.code}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Optional notes or usage context..."
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          style={[styles.input, styles.descriptionInput]}
        />
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Tags</Text>
        <View style={styles.tagInputRow}>
          <TextInput
            value={tagInput}
            onChangeText={setTagInput}
            onSubmitEditing={addTagFromInput}
            placeholder="Add tag (e.g. react, auth)"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            style={[styles.input, styles.tagTextInput]}
          />
          <Button
            label="Add"
            variant="secondary"
            onPress={addTagFromInput}
            style={styles.addTagButton}
          />
        </View>

        {tags.length > 0 ? (
          <View style={styles.tagsWrap}>
            {tags.map((tag) => (
              <Pressable
                key={tag}
                onPress={() => removeTag(tag)}
                accessibilityRole="button"
                accessibilityLabel={`Remove tag ${tag}`}
                style={styles.tagChip}>
                <Text style={styles.tagChipText}>#{tag}</Text>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  size={12}
                  tintColor={colors.accentLight}
                />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <Button
        label={submitLabel}
        onPress={handleSubmit}
        loading={submitting}
        style={styles.submitButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    fontSize: fontSizes.sm,
  },
  inputError: {
    borderColor: colors.error,
  },
  codeInput: {
    fontFamily: fontFamilies.mono,
    minHeight: 180,
    lineHeight: 20,
  },
  descriptionInput: {
    minHeight: 84,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSizes.xs,
    fontWeight: '500',
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorBannerText: {
    color: colors.error,
    fontSize: fontSizes.sm,
    fontWeight: '500',
  },
  languageRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  langChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  langChipSelected: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  langDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  langLabel: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  langLabelSelected: {
    color: colors.accentLight,
  },
  tagInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tagTextInput: {
    flex: 1,
  },
  addTagButton: {
    minHeight: 46,
    paddingHorizontal: spacing.lg,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  tagChipText: {
    color: colors.accentLight,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: spacing.sm,
  },
});
