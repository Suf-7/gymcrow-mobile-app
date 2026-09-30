import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { AppText } from '@/src/components/ui/AppText';
import { formatCountdown, msUntilExpiry } from '@/src/lib/entry';
import { colors, radius, space } from '@/src/theme/tokens';

type Props = {
  payload: string;
  expiresAt: string;
  nowMs: number;
  contained?: boolean;
};

export function QRDisplay({ payload, expiresAt, nowMs, contained = false }: Props) {
  const [cardWidth, setCardWidth] = useState(0);
  const remaining = msUntilExpiry(expiresAt, nowMs);
  const progress = Math.min(1, remaining / 60_000);
  const qrSize = contained ? Math.round(Math.min(148, Math.max(112, cardWidth * 0.36 || 128))) : 210;

  return (
    <View
      style={contained ? styles.card : styles.wrap}
      onLayout={contained ? (event) => setCardWidth(event.nativeEvent.layout.width) : undefined}
    >
      <View
        style={[
          styles.frame,
          contained && { width: qrSize + 8, height: qrSize + 8, borderRadius: radius.card, borderWidth: 0 },
        ]}
        accessibilityLabel="Entry QR code"
      >
        <QRCode value={payload} size={qrSize} color={colors.ink} backgroundColor={colors.surface} />
      </View>
      <AppText variant="cardTitle">Show this at reception</AppText>
      <AppText variant="caption">Refreshes in {formatCountdown(remaining)}</AppText>
      <View
        style={[styles.track, contained && styles.trackWide]}
        accessibilityLabel={`Refreshes in ${formatCountdown(remaining)}`}
      >
        <View style={[styles.fill, { width: `${Math.max(6, progress * 100)}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: space.sm,
  },
  card: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: space.lg,
    paddingHorizontal: space.lg,
  },
  frame: {
    width: 250,
    height: 250,
    borderRadius: 32,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: 180,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  trackWide: {
    alignSelf: 'stretch',
    width: '100%',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
});
