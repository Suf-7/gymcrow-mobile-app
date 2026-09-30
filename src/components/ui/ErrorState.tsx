import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { toUserMessage } from '@/src/lib/errors';
import { colors, radius, space } from '@/src/theme/tokens';

type Props = {
  error: unknown;
  onRetry: () => void;
  title?: string;
};

export function ErrorState({ error, onRetry, title = 'Unable to load this' }: Props) {
  return (
    <View style={styles.wrap}>
      <AppText variant="cardTitle">{title}</AppText>
      <AppText variant="body" color={colors.muted}>
        {toUserMessage(error)}
      </AppText>
      <AppButton label="Try again" onPress={onRetry} variant="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: space.xxl,
    gap: space.md,
  },
});
