import { CameraView, useCameraPermissions } from 'expo-camera';
import { Linking, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { colors, space } from '@/src/theme/tokens';

type Props = { onRead: (value: string) => void };

export function DeskScanner({ onRead }: Props) {
  const [permission, request] = useCameraPermissions();
  if (!permission) return <View style={styles.fill} />;
  if (!permission.granted) {
    return (
      <View style={[styles.fill, styles.ask]}>
        <AppText variant="sectionTitle" color={colors.onDark}>
          GymFlow needs your camera
        </AppText>
        <AppText variant="body" color={colors.onDarkMuted}>
          It is only used to read the check-in code at the front desk.
        </AppText>
        <AppButton
          label={permission.canAskAgain ? 'Allow camera' : 'Open settings'}
          onPress={() => (permission.canAskAgain ? request() : Linking.openSettings())}
        />
      </View>
    );
  }
  return (
    <CameraView
      style={styles.fill}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      onBarcodeScanned={({ data }) => onRead(data)}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  ask: { justifyContent: 'center', gap: space.lg, padding: space.xxl },
});
