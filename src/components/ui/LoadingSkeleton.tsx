import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { pulseTiming } from '@/src/theme/motion';
import { colors, radius, space } from '@/src/theme/tokens';

type Props = {
  height?: number;
  lines?: number;
};

export function LoadingSkeleton({ height = 72, lines = 3 }: Props) {
  return (
    <View accessibilityLabel="Loading" style={styles.group}>
      {Array.from({ length: lines }, (_, index) => (
        <Bone key={index} height={height} />
      ))}
    </View>
  );
}

function Bone({ height }: { height: number }) {
  const opacity = useSharedValue(0.45);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    opacity.value = withRepeat(withTiming(1, pulseTiming), -1, true);
  }, [opacity]);

  return <Animated.View style={[styles.bone, animated, { height }]} />;
}

const styles = StyleSheet.create({
  group: {
    gap: space.md,
  },
  bone: {
    borderRadius: radius.card,
    backgroundColor: '#E6E9E2',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
