import { useRouter } from 'expo-router';
import { ScanLine } from 'lucide-react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { Card } from '@/src/components/ui/Card';
import { useCheckIn } from '@/src/features/check-in/CheckInProvider';
import { entryUnavailableMessage } from '@/src/lib/entry';
import { colors, radius, space } from '@/src/theme/tokens';
import type { EntryUnavailableReason } from '@/src/types/api';

// Browsers, and so the iPhone Home Screen app, stop when they are closed.
const sendNote =
  Platform.OS === 'web' ? 'Sent to your gym when you are online with GymCrow open.' : 'Sent to your gym once you are online.';

/** `blocked` is why the member cannot enter. Leave it empty when it is not known, such as offline. */
export function CheckInCard({ blocked }: { blocked?: EntryUnavailableReason | null }) {
  const router = useRouter();
  const { waiting, refusal, dismissRefusal } = useCheckIn();

  return (
    <Card style={styles.card}>
      {blocked ? (
        <View style={styles.copy}>
          <AppText variant="cardTitle">Entry unavailable</AppText>
          <AppText variant="body" color={colors.muted}>
            {entryUnavailableMessage(blocked)}
          </AppText>
        </View>
      ) : (
        <>
          <View style={styles.row}>
            <View style={styles.icon}>
              <ScanLine color={colors.accent} size={24} strokeWidth={2.2} />
            </View>
            <View style={styles.copy}>
              <AppText variant="cardTitle">At the gym?</AppText>
              <AppText variant="body" color={colors.muted}>
                Scan the code at the front desk.
              </AppText>
            </View>
          </View>
          <AppButton label="Scan to check in" onPress={() => router.push('/(member)/scan')} />
        </>
      )}
      {waiting > 0 ? (
        <View style={styles.note} accessibilityLiveRegion="polite">
          <AppText variant="label">{waiting === 1 ? '1 visit saved on this phone' : `${waiting} visits saved on this phone`}</AppText>
          <AppText variant="caption">{sendNote}</AppText>
        </View>
      ) : null}
      {refusal ? (
        <View style={[styles.note, styles.refused]} accessibilityRole="alert">
          <AppText variant="label" color={colors.danger}>
            A saved visit was not added
          </AppText>
          <AppText variant="caption" color={colors.ink}>
            {refusal}
          </AppText>
          <AppButton label="OK" variant="soft" onPress={dismissRefusal} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.input,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: 2 },
  note: { gap: 2, padding: space.md, borderRadius: radius.control, backgroundColor: colors.neutralBg },
  refused: { gap: space.sm, backgroundColor: colors.dangerBg },
});
