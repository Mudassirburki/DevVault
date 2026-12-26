import { DarkTheme } from 'expo-router';

import { colors } from './colors';
import { radii, spacing } from './spacing';
import { fontFamilies, fontSizes, lineHeights, typography } from './typography';

export const theme = {
  colors,
  spacing,
  radii,
  typography,
  fontFamilies,
  fontSizes,
  lineHeights,
} as const;

export const navigationTheme = {
  ...DarkTheme,
  dark: true,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.tabBarBackground,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.accent,
  },
};

export { colors, fontFamilies, fontSizes, lineHeights, radii, spacing, typography };
export type AppTheme = typeof theme;
