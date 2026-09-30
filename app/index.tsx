import { Redirect } from 'expo-router';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';

export default function Index() {
  const { status, error, retry } = useAuth();

  if (status === 'error') {
    return (
      <Screen title="GymFlow" kicker="Connection">
        <ErrorState title="Could not restore your session" error={error} onRetry={retry} />
      </Screen>
    );
  }

  if (status === 'signed_out') return <Redirect href="/(auth)/sign-in" />;
  if (status === 'disabled') return <Redirect href="/blocked" />;
  if (status === 'member') return <Redirect href="/(member)/(tabs)" />;
  return null;
}
