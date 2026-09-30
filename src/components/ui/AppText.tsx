import { Text, TextProps, TextStyle } from 'react-native';
import { colors, type, TypeVariant } from '@/src/theme/tokens';

type Props = TextProps & {
  variant?: TypeVariant;
  color?: string;
  heading?: boolean;
};

export function AppText({ variant = 'body', color, heading, style, ...props }: Props) {
  const variantStyle = type[variant] as TextStyle;
  const resolved =
    color ??
    (variant === 'caption' ? colors.muted : colors.ink);

  return (
    <Text
      accessibilityRole={heading ? 'header' : props.accessibilityRole}
      maxFontSizeMultiplier={variant === 'metricLarge' ? 1.3 : props.maxFontSizeMultiplier}
      style={[variantStyle, { color: resolved }, style]}
      {...props}
    />
  );
}
