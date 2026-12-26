export const colors = {
  // Core surfaces
  background: '#0B0B14',
  backgroundElevated: '#10101C',
  surface: '#141421',
  surfaceElevated: '#1B1B2D',
  surfacePressed: '#1F1F33',

  // Brand accent
  accent: '#8B5CF6',
  accentLight: '#A78BFA',
  accentDark: '#7C3AED',
  accentMuted: 'rgba(139, 92, 246, 0.16)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1B5',
  textMuted: '#6E6E85',

  // Borders & dividers
  border: '#242438',
  borderFocus: '#8B5CF6',

  // Semantic status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Navigation
  tabBarBackground: '#0F0F1A',
  tabBarBorder: '#1E1E2E',
  tabBarActive: '#8B5CF6',
  tabBarInactive: '#6E6E85',
} as const;

export type Colors = typeof colors;
