import AsyncStorage from '@react-native-async-storage/async-storage';

import { SUPPORTED_LANGUAGES } from '@/constants';
import type { CodeLanguage } from '@/types';

export type ThemePreference = 'dark' | 'system' | 'light';

export interface AppPreferences {
  theme: ThemePreference;
  defaultLanguage: CodeLanguage;
}

const PREFS_THEME_KEY = 'devvault_pref_theme';
const PREFS_DEFAULT_LANGUAGE_KEY = 'devvault_pref_default_language';

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'dark',
  defaultLanguage: 'typescript',
};

function isValidTheme(value: string | null): value is ThemePreference {
  return value === 'dark' || value === 'system' || value === 'light';
}

function isValidLanguage(value: string | null): value is CodeLanguage {
  return Boolean(
    value && SUPPORTED_LANGUAGES.some((lang) => lang.id === value)
  );
}

export async function getAppPreferences(): Promise<AppPreferences> {
  const [storedTheme, storedLanguage] = await Promise.all([
    AsyncStorage.getItem(PREFS_THEME_KEY),
    AsyncStorage.getItem(PREFS_DEFAULT_LANGUAGE_KEY),
  ]);

  return {
    theme: isValidTheme(storedTheme) ? storedTheme : DEFAULT_PREFERENCES.theme,
    defaultLanguage: isValidLanguage(storedLanguage)
      ? storedLanguage
      : DEFAULT_PREFERENCES.defaultLanguage,
  };
}

export async function setThemePreference(
  theme: ThemePreference
): Promise<AppPreferences> {
  await AsyncStorage.setItem(PREFS_THEME_KEY, theme);
  return getAppPreferences();
}

export async function setDefaultLanguagePreference(
  language: CodeLanguage
): Promise<AppPreferences> {
  await AsyncStorage.setItem(PREFS_DEFAULT_LANGUAGE_KEY, language);
  return getAppPreferences();
}
