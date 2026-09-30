import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { space } from '@/src/theme/tokens';

type Props = {
  title: string;
  trailing?: ReactNode;
};

export function SectionHeader({ title, trailing }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="sectionTitle" heading>
        {title}
      </AppText>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xl,
    marginBottom: space.md,
  },
});
