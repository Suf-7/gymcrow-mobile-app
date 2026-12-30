import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { CheckInCard } from '@/src/components/CheckInCard';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { MembershipCard } from '@/src/components/ui/MembershipCard';
import { PersonalHome } from '@/src/components/PersonalHome';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { firstName, timeGreeting } from '@/src/lib/format';
import { api } from '@/src/services/api';
import { space } from '@/src/theme/tokens';

export default function HomeScreen() {
  const { profile } = useAuth();
  return profile?.standalone ? <PersonalHome name={profile.name} /> : <GymHome />;
}

function GymHome() {
  const { profile } = useAuth();
  const membership = useQuery({ queryKey: ['membership'], queryFn: () => api.membership() });
  const name = profile?.name ?? 'Member';

  return (
    <Screen
      kicker={timeGreeting(new Date())}
      title={firstName(name)}
      tabInset
      refreshing={membership.isRefetching}
      onRefresh={() => membership.refetch()}
    >
      <View style={styles.stack}>
        {membership.isLoading ? <LoadingSkeleton lines={1} height={160} /> : null}
        {membership.isError ? <ErrorState error={membership.error} onRetry={() => membership.refetch()} /> : null}
        {membership.data ? <MembershipCard membership={membership.data} gymName={profile?.gymName} /> : null}

        {membership.isLoading ? null : <CheckInCard blocked={membership.data?.entryUnavailableReason} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.lg,
  },
});
