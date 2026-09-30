import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { initials } from '@/src/lib/format';

type Props = {
  name: string;
  size?: number;
};

export function Avatar({ name, size = 40 }: Props) {
  return (
    <View
      accessibilityLabel={`${name} avatar`}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <AppText variant="label">{initials(name)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: '#DFE3DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
