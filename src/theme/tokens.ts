import { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  background: '#F7F8F5',
  surface: '#FFFFFF',
  ink: '#10120F',
  muted: '#71776D',
  border: '#E3E6DF',
  dark: '#171A16',
  accent: '#B9E635',
  accentInk: '#172000',
  onDark: '#F7F8F5',
  onDarkMuted: '#B8BEB3',
  success: '#2E7D4F',
  successBg: '#EDF5DC',
  warning: '#A65F16',
  warningBg: '#FBEFDF',
  danger: '#B33A33',
  dangerBg: '#F8E5E2',
  info: '#3D4A44',
  infoBg: '#E7ECE8',
  neutralBg: '#F0F2ED',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  control: 12,
  input: 16,
  card: 20,
  sheet: 28,
  pill: 999,
} as const;

export const shadow: ViewStyle = {
  shadowColor: '#141812',
  shadowOpacity: 0.05,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 1,
};

export const type = {
  display: {
    fontFamily: 'Inter_700Bold',
    fontSize: 34,
    letterSpacing: -1.2,
    lineHeight: 38,
  },
  pageTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    letterSpacing: -0.8,
    lineHeight: 32,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  cardTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  bodyMedium: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 16,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
  },
  buttonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },
  metricLarge: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    letterSpacing: -1,
    lineHeight: 32,
  },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
