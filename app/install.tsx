import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { Card } from '@/src/components/ui/Card';
import { Mark } from '@/src/components/ui/Mark';
import { Screen } from '@/src/components/ui/Screen';
import { APK_URL, isInAppBrowser, LATEST_RELEASE_URL, phoneFrom, type Phone } from '@/src/lib/install';
import { colors, radius, space } from '@/src/theme/tokens';

type Visitor = { phone: Phone; inApp: boolean; page: string };

/** Opened by the "Get the app" poster. Shows the steps for the phone that scanned it. */
export default function InstallScreen() {
  const { gym } = useLocalSearchParams<{ gym?: string }>();
  const router = useRouter();
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [apk, setApk] = useState<'checking' | 'ready' | 'missing'>('checking');
  const code = typeof gym === 'string' && /^[a-z0-9]{4,12}$/i.test(gym) ? gym.toUpperCase() : null;

  // The page is drawn ahead of time, before the phone is known.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const agent = navigator.userAgent;
    const phone = phoneFrom(agent, navigator.maxTouchPoints);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisitor({ phone, inApp: isInAppBrowser(agent), page: window.location.href });
    if (phone !== 'android') return;
    fetch(LATEST_RELEASE_URL)
      .then((response) => setApk(response.status === 404 ? 'missing' : 'ready'))
      .catch(() => setApk('ready'));
  }, []);

  if (Platform.OS !== 'web') return <Redirect href="/" />;

  return (
    <Screen>
      <View style={styles.page}>
        <View style={styles.hero}>
          <Mark size={52} />
          <AppText variant="display" heading color={colors.onDark}>
            Get GymCrow
          </AppText>
          <AppText variant="body" color={colors.onDarkMuted}>
            Check in, see your plan, pay your fees and follow workouts.
          </AppText>
        </View>

        {visitor?.inApp ? (
          <Card style={styles.warning}>
            <AppText variant="cardTitle">Open this page in your browser first</AppText>
            <AppText variant="body">
              {visitor.phone === 'iphone' ? 'Use the menu here and choose Open in Safari.' : 'Use the menu here and choose Open in Chrome.'}
            </AppText>
          </Card>
        ) : null}

        {visitor?.phone === 'android' && apk === 'ready' ? (
          <Card style={styles.card}>
            <AppText variant="sectionTitle">Install on Android</AppText>
            <AppButton label="Download GymCrow" onPress={() => Linking.openURL(APK_URL)} />
            <Steps
              items={[
                'Open the downloaded file, GymCrow.apk.',
                'If your phone asks, allow your browser to install apps.',
                'Tap Install, then open GymCrow and sign in.',
              ]}
            />
          </Card>
        ) : null}
        {visitor?.phone === 'android' && apk === 'missing' ? (
          <HomeScreenSteps
            title="Install on Android"
            items={['Tap the ⋮ menu in Chrome.', 'Choose Add to Home screen, then Install.', 'Open GymCrow from your Home screen and sign in.']}
          />
        ) : null}
        {visitor?.phone === 'iphone' ? (
          <HomeScreenSteps
            title="Install on iPhone"
            items={['Tap the Share button in Safari.', 'Scroll down and choose Add to Home Screen, then Add.', 'Open GymCrow from your Home Screen and sign in there.']}
          />
        ) : null}
        {visitor?.phone === 'computer' ? (
          <Card style={styles.centered}>
            <AppText variant="sectionTitle">Scan this with your phone</AppText>
            <QRCode value={visitor.page} size={190} color={colors.ink} backgroundColor={colors.surface} />
          </Card>
        ) : null}

        <Card style={styles.card}>
          <AppText variant="sectionTitle">Signing in</AppText>
          <AppText variant="body" color={colors.muted}>
            Already a member? Ask the front desk for an app code, then choose “I have an app code”.
          </AppText>
          {code ? (
            <>
              <AppText variant="body" color={colors.muted}>
                New here? Choose “Create an account” and enter your gym code:
              </AppText>
              <View style={styles.code}>
                <AppText variant="metricLarge" selectable>
                  {code}
                </AppText>
              </View>
            </>
          ) : null}
        </Card>

        <AppButton label="Use it in this browser instead" variant="soft" onPress={() => router.push('/')} />
      </View>
    </Screen>
  );
}

function HomeScreenSteps({ title, items }: { title: string; items: string[] }) {
  return (
    <Card style={styles.card}>
      <AppText variant="sectionTitle">{title}</AppText>
      <Steps items={items} />
    </Card>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <View style={styles.steps}>
      {items.map((item, index) => (
        <View key={item} style={styles.step}>
          <View style={styles.number}>
            <AppText variant="label">{index + 1}</AppText>
          </View>
          <AppText variant="body" style={styles.stepText}>
            {item}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: space.lg, paddingBottom: space.xxl },
  hero: { gap: space.md, padding: space.xxl, borderRadius: radius.sheet, backgroundColor: colors.dark },
  card: { gap: space.lg },
  centered: { alignItems: 'center', gap: space.lg },
  warning: { gap: space.xs, backgroundColor: colors.warningBg, borderColor: colors.warningBg },
  steps: { gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  number: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  stepText: { flex: 1, paddingTop: 3 },
  code: { alignItems: 'center', padding: space.lg, borderRadius: radius.input, backgroundColor: colors.neutralBg },
});
