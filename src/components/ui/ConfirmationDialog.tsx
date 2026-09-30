import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { colors, radius, space } from '@/src/theme/tokens';

type Props = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
  loading?: boolean;
};

export function ConfirmationDialog({
  visible,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  destructive = false,
  loading = false,
}: Props) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onCancel}>
      <View style={styles.root}>
        <Pressable accessibilityLabel="Dismiss dialog" style={styles.backdrop} onPress={onCancel} />
        <Animated.View accessibilityViewIsModal entering={FadeIn.duration(280)} style={styles.card}>
          <AppText variant="sectionTitle">{title}</AppText>
          <AppText variant="body" color={colors.muted}>
            {body}
          </AppText>
          <View style={styles.actions}>
            <AppButton label="Cancel" onPress={onCancel} variant="soft" style={styles.action} />
            <AppButton
              label={confirmLabel}
              onPress={onConfirm}
              variant={destructive ? 'danger' : 'dark'}
              loading={loading}
              style={styles.action}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    padding: space.xxl,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(16,18,15,0.4)',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.sheet,
    padding: space.xxl,
    gap: space.md,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
  action: {
    flex: 1,
  },
});
