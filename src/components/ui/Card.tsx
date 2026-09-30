import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadow, space } from '@/src/theme/tokens';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
  dark?: boolean;
};

export function Card({ children, style, dark = false }: Props) {
  return <View style={[styles.card, dark && styles.dark, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    ...shadow,
  },
  dark: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
});
