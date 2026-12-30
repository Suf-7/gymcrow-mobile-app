import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, CloudOff, TriangleAlert, X } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { useCheckIn } from '@/src/features/check-in/CheckInProvider';
import { DeskScanner } from '@/src/features/check-in/DeskScanner';
import { setDeskLink } from '@/src/features/check-in/deskLink';
import type { ScanOutcome } from '@/src/features/check-in/scanQueue';
import { isDeskCode, readDeskCode } from '@/src/lib/deskCode';
import { toUserMessage } from '@/src/lib/errors';
import { formatDateTime } from '@/src/lib/format';
import { colors, radius, space } from '@/src/theme/tokens';

/** Reads the poster with the camera, or confirms a code that came from the poster's link. */
export default function ScanScreen() {
  const { d } = useLocalSearchParams<{ d?: string }>();
  const { profile } = useAuth();
  const { checkIn } = useCheckIn();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [linked, setLinked] = useState(isDeskCode(d) ? d : null);
  const [sending, setSending] = useState(false);
  const [wrongCode, setWrongCode] = useState(false);
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);
  const busy = useRef(false);

  useEffect(() => setDeskLink(null), []);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/(member)/(tabs)/entry'));

  const submit = useCallback(
    async (code: string) => {
      if (busy.current) return;
      busy.current = true;
      setSending(true);
      let next: ScanOutcome;
      try {
        next = await checkIn(code);
      } catch (error) {
        next = { state: 'refused', message: toUserMessage(error) };
      }
      if (Platform.OS !== 'web') {
        const kind = next.state === 'refused' ? Haptics.NotificationFeedbackType.Error : Haptics.NotificationFeedbackType.Success;
        Haptics.notificationAsync(kind).catch(() => undefined);
      }
      setOutcome(next);
      setSending(false);
    },
    [checkIn],
  );

  const onRead = useCallback(
    (value: string) => {
      const code = readDeskCode(value);
      setWrongCode(!code);
      if (code) submit(code);
    },
    [submit],
  );

  const again = () => {
    busy.current = false;
    setLinked(null);
    setWrongCode(false);
    setOutcome(null);
  };

  return (
    <View style={styles.root}>
      {outcome ? (
        <Result outcome={outcome} gymName={profile?.gymName ?? 'your gym'} onDone={close} onAgain={again} />
      ) : sending ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} size="large" />
          <AppText variant="body" color={colors.onDark}>
            Checking you in
          </AppText>
        </View>
      ) : linked ? (
        <View style={styles.center}>
          <AppText variant="pageTitle" heading color={colors.onDark} style={styles.text}>
            {`Check in at ${profile?.gymName ?? 'your gym'}?`}
          </AppText>
          <AppButton label="Check in" onPress={() => submit(linked)} style={styles.wide} />
        </View>
      ) : (
        <>
          <DeskScanner onRead={onRead} />
          <View pointerEvents="none" style={styles.overlay}>
            <View style={styles.frame} />
            <View style={styles.hint}>
              <AppText variant="label" color={colors.onDark} style={styles.text}>
                {wrongCode ? 'That is not a check-in code. Scan the poster at the front desk.' : 'Point your camera at the code on the front desk'}
              </AppText>
            </View>
          </View>
        </>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={close}
        style={[styles.close, { top: insets.top + space.sm }]}
      >
        <X color={colors.onDark} size={22} />
      </Pressable>
    </View>
  );
}

function Result({
  outcome,
  gymName,
  onDone,
  onAgain,
}: {
  outcome: ScanOutcome;
  gymName: string;
  onDone: () => void;
  onAgain: () => void;
}) {
  const refused = outcome.state === 'refused';
  const Icon = refused ? TriangleAlert : outcome.state === 'waiting' ? CloudOff : Check;
  const title = refused
    ? 'Not checked in'
    : outcome.state === 'waiting'
      ? 'Visit saved'
      : outcome.checkIn.alreadyCheckedIn
        ? 'Already checked in'
        : 'You’re checked in';
  const body = refused
    ? outcome.message
    : outcome.state === 'waiting'
      ? `There is no connection right now. ${Platform.OS === 'web' ? `Open GymFlow when you are online and this visit goes to ${gymName}.` : `This visit goes to ${gymName} once you are online.`}`
      : `${gymName}, ${formatDateTime(outcome.checkIn.checkedInAt)}`;

  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <Animated.View entering={ZoomIn.duration(320)} style={[styles.badge, refused && styles.badgeRefused]}>
        <Icon color={refused ? colors.danger : colors.accentInk} size={52} strokeWidth={2.6} />
      </Animated.View>
      <Animated.View entering={FadeIn.duration(320)} style={styles.copy}>
        <AppText variant="display" heading color={colors.onDark} style={styles.text}>
          {title}
        </AppText>
        <AppText variant="body" color={colors.onDarkMuted} style={styles.text}>
          {body}
        </AppText>
      </Animated.View>
      <AppButton label={refused ? 'Scan again' : 'Done'} onPress={refused ? onAgain : onDone} style={styles.wide} />
    </View>
  );
}

const FRAME = 250;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark, overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxl, padding: space.xxl },
  copy: { gap: space.sm, maxWidth: 360 },
  text: { textAlign: 'center' },
  wide: { alignSelf: 'center', width: '100%', maxWidth: 360 },
  badge: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRefused: { backgroundColor: colors.dangerBg },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: space.xxl },
  frame: { width: FRAME, height: FRAME, borderRadius: radius.sheet, borderWidth: 4, borderColor: colors.accent },
  hint: {
    maxWidth: 300,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.input,
    backgroundColor: 'rgba(16,18,15,0.78)',
  },
  close: {
    position: 'absolute',
    right: space.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,18,15,0.6)',
  },
});
