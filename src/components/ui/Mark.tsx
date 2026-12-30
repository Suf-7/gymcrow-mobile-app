import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/src/theme/tokens';

type Props = { size?: number; color?: string; /** The surface behind the mark, which shows through as the crow. */ background?: string };

/** The GymCrow mark: a crow on a weight plate. */
export function Mark({ size = 40, color = colors.accent, background = colors.dark }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      <Circle cx={50} cy={50} r={48} fill={color} />
      <Path d="M9.5 113.1C5.3 57.7 14.6 22.4 43.1 22.4C53.2 22.4 59.9 26.6 64.1 34.2C76.7 35.8 85.1 44.2 87.7 57.7C79.3 52.6 70.0 52.6 59.9 56.0C59.9 61.9 61.6 66.9 65.8 72.8L54.9 71.1L59.1 83.7L47.3 79.5L51.5 113.1Z" fill={background} />
      <Circle cx={49.9} cy={40.9} r={4.6} fill={color} />
    </Svg>
  );
}
