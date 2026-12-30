import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/src/theme/tokens';

/** The GymFlow mark: a weight plate with three grips. */
export function Mark({ size = 40, color = colors.accent }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} accessible={false}>
      <Circle cx={50} cy={50} r={42.5} strokeWidth={11} />
      <Circle cx={50} cy={50} r={17.5} strokeWidth={16} />
      <Path d="M50.0 74.0L50.0 88.0M29.2 38.0L17.1 31.0M70.8 38.0L82.9 31.0" strokeWidth={13} />
    </Svg>
  );
}
