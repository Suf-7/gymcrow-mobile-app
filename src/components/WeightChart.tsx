import { StyleSheet, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { AppText } from '@/src/components/ui/AppText';
import { colors, space } from '@/src/theme/tokens';

type Point = { label: string; value: number };

export function WeightChart({ points }: { points: Point[] }) {
  if (points.length < 2) {
    return <AppText variant="caption">Add another weight entry to see your progress.</AppText>;
  }

  const width = 320;
  const height = 140;
  const min = Math.min(...points.map((point) => point.value));
  const max = Math.max(...points.map((point) => point.value));
  const span = max - min || 1;
  const coords = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * (width - 16) + 8;
      const y = height - 16 - ((point.value - min) / span) * (height - 32);
      return `${x},${y}`;
    })
    .join(' ');
  const latest = points[points.length - 1];

  return (
    <View accessibilityLabel={`Weight progress. Latest ${latest.value} kilograms on ${latest.label}`}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Polyline points={coords} fill="none" stroke={colors.dark} strokeWidth={3} strokeLinejoin="round" />
      </Svg>
      <AppText variant="caption" style={styles.caption}>
        {points[0].label} to {latest.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  caption: {
    marginTop: space.sm,
  },
});
