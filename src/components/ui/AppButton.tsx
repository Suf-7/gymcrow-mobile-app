import * as Haptics from 'expo-haptics';
import { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { AppText } from '@/src/components/ui/AppText';
import { pressSpring } from '@/src/theme/motion';
import { colors, radius } from '@/src/theme/tokens';

type Variant = 'primary' | 'dark' | 'soft' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: ViewStyle;
};

const palette: Record<Variant, { background: string; text: string }> = {
  primary: { background: colors.accent, text: colors.accentInk },
  dark: { background: colors.dark, text: colors.onDark },
  soft: { background: colors.neutralBg, text: colors.ink },
  danger: { background: colors.dangerBg, text: colors.danger },
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
}: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colorsForVariant = palette[variant];
  const inactive = disabled || loading;

  return (
    <Animated.View style={[animated, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: inactive, busy: loading }}
        disabled={inactive}
        onPress={() => {
          if (variant === 'primary' && Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
          }
          onPress();
        }}
        onPressIn={() => {
          // Reanimated shared values are updated in place.
          // eslint-disable-next-line react-hooks/immutability
          scale.value = withSpring(0.97, pressSpring);
        }}
        onPressOut={() => {
          // eslint-disable-next-line react-hooks/immutability
          scale.value = withSpring(1, pressSpring);
        }}
        style={[styles.button, { backgroundColor: colorsForVariant.background }, inactive && styles.inactive]}
      >
        {loading ? (
          <ActivityIndicator color={colorsForVariant.text} />
        ) : (
          <>
            {icon}
            <AppText variant="buttonText" color={colorsForVariant.text}>
              {label}
            </AppText>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radius.input,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  inactive: {
    opacity: 0.5,
  },
});
