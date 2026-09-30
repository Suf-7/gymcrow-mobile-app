import { Link, Stack } from 'expo-router';
import { AppText } from '@/src/components/ui/AppText';
import { Screen } from '@/src/components/ui/Screen';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found', headerShown: false }} />
      <Screen title="That screen is missing" kicker="GymFlow">
        <Link href="/">
          <AppText variant="label">Back to GymFlow</AppText>
        </Link>
      </Screen>
    </>
  );
}
