import { AlertCircle, Check, Clock, Info, Minus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors, radius, space } from '@/src/theme/tokens';

export type PillTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const tones = {
  success: { background: colors.successBg, color: colors.success, Icon: Check },
  warning: { background: colors.warningBg, color: colors.warning, Icon: Clock },
  danger: { background: colors.dangerBg, color: colors.danger, Icon: AlertCircle },
  info: { background: colors.infoBg, color: colors.info, Icon: Info },
  neutral: { background: colors.neutralBg, color: colors.muted, Icon: Minus },
} as const;

type Props = {
  label: string;
  tone: PillTone;
};

export function StatusPill({ label, tone }: Props) {
  const toneStyle = tones[tone];
  const Icon = toneStyle.Icon;
  return (
    <View
      accessibilityLabel={label}
      style={[styles.pill, { backgroundColor: toneStyle.background }]}
    >
      <Icon color={toneStyle.color} size={12} strokeWidth={2.4} />
      <AppText variant="caption" color={toneStyle.color}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
  },
});
