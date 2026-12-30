import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { Mark } from '@/src/components/ui/Mark';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { setDeskLink } from '@/src/features/check-in/deskLink';
import { isDeskCode } from '@/src/lib/deskCode';
import { colors, space } from '@/src/theme/tokens';

/** Where the check-in poster's link opens when it is read by the phone's own camera. */
export default function CheckInLink() {
  const { d } = useLocalSearchParams<{ d?: string }>();
  const { status } = useAuth();
  const router = useRouter();

  if (status === 'loading') return null;
  if (status === 'member') return <Redirect href={{ pathname: '/(member)/scan', params: isDeskCode(d) ? { d } : {} }} />;
  if (status !== 'signed_out') return <Redirect href="/" />;

  return (
    <Screen>
      <View style={styles.content}>
        <Mark size={56} color={colors.ink} background={colors.background} />
        <View style={styles.copy}>
          <AppText variant="display" heading>
            Check in with GymCrow
          </AppText>
          <AppText variant="body" color={colors.muted}>
            Already have the app? Open it and tap Scan to check in. Otherwise sign in here, or install it first.
          </AppText>
        </View>
        <AppButton
          label="Sign in and check in"
          onPress={() => {
            setDeskLink(isDeskCode(d) ? d : null);
            router.push('/(auth)/sign-in');
          }}
        />
        <AppButton label="Get the app" variant="soft" onPress={() => router.push('/install')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 440, alignSelf: 'center', paddingTop: space.xxxl, gap: space.lg },
  copy: { gap: space.sm, marginBottom: space.sm },
});
