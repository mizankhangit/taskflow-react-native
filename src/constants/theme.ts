export const LIGHT_COLORS = {
  primary: '#6558D9',
  primaryLight: '#EAE7FF',
  onPrimary: '#FFFFFF',

  background: '#F7F8FC',
  surface: '#FFFFFF',

  text: '#1F2937',
  textSecondary: '#6B7280',
  textMuted: '#6B7280',

  border: '#E5E7EB',

  success: '#047857',
  danger: '#B91C1C',
  warning: '#92400E',

  dangerSolid: '#B91C1C',
  onDanger: '#FFFFFF',

  progressBackground: '#6558D9',
  onProgress: '#FFFFFF',

  inverseSurface: '#1F2937',
  onInverseSurface: '#FFFFFF',
  inverseAccent: '#C4B5FD',

  overlay: 'rgba(0,0,0,0.5)',

  white: '#FFFFFF',
  black: '#000000',
};

export type ThemeColors = typeof LIGHT_COLORS;

export const DARK_COLORS: ThemeColors = {
  primary: '#A99CFF',
  primaryLight: '#312E56',
  onPrimary: '#17112F',

  background: '#111827',
  surface: '#1F2937',

  text: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textMuted: '#9CA3AF',

  border: '#374151',

  success: '#86EFAC',
  danger: '#FCA5A5',
  warning: '#FCD34D',

  dangerSolid: '#B91C1C',
  onDanger: '#FFFFFF',

  progressBackground: '#6558D9',
  onProgress: '#FFFFFF',

  inverseSurface: '#E5E7EB',
  onInverseSurface: '#111827',
  inverseAccent: '#4338CA',

  overlay: 'rgba(0,0,0,0.65)',

  white: '#FFFFFF',
  black: '#000000',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
  full: 999,
};

export const FONT_SIZE = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};