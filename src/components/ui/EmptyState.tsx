import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors, radius, space } from '@/src/theme/tokens';

type Props = {
  icon?: ReactNode;
  title: string;
  body: string;
};

export function EmptyState({ icon, title, body }: Props) {
  return (
    <View style={styles.wrap}>
      {icon}
      <AppText variant="cardTitle">{title}</AppText>
      <AppText variant="body" color={colors.muted} style={styles.body}>
        {body}
      </AppText>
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
    alignItems: 'flex-start',
    gap: space.sm,
  },
  body: {
    maxWidth: 320,
  },
});
