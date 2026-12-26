import { TextStyle } from 'react-native';

import { colors } from './colors';

export const fontFamilies = {
  sans: undefined,
  mono: 'SpaceMono',
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
} as const;

export const lineHeights = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 26,
  xl: 30,
  xxl: 36,
} as const;

export const typography = {
  heading1: {
    fontSize: fontSizes.xxl,
    lineHeight: lineHeights.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  } satisfies TextStyle,
  heading2: {
    fontSize: fontSizes.xl,
    lineHeight: lineHeights.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  title: {
    fontSize: fontSizes.lg,
    lineHeight: lineHeights.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  } satisfies TextStyle,
  body: {
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    fontWeight: '400',
    color: colors.textPrimary,
  } satisfies TextStyle,
  bodySecondary: {
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    fontWeight: '400',
    color: colors.textSecondary,
  } satisfies TextStyle,
  caption: {
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    fontWeight: '500',
    color: colors.textMuted,
  } satisfies TextStyle,
  label: {
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  } satisfies TextStyle,
  code: {
    fontFamily: fontFamilies.mono,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textPrimary,
  } satisfies TextStyle,
} as const;

export type Typography = typeof typography;
