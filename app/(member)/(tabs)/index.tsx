import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { Card } from '@/src/components/ui/Card';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { MembershipCard } from '@/src/components/ui/MembershipCard';
import { PersonalHome } from '@/src/components/PersonalHome';
import { QRDisplay } from '@/src/components/ui/QRDisplay';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { entryUnavailableMessage, isEntryCodeExpired, msUntilRefresh } from '@/src/lib/entry';
import { firstName, timeGreeting } from '@/src/lib/format';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';

export default function HomeScreen() {
  const { profile } = useAuth();
  return profile?.standalone ? <PersonalHome name={profile.name} /> : <GymHome />;
}

function GymHome() {
  const { profile } = useAuth();
  const [now, setNow] = useState(() => Date.now());
  const membership = useQuery({ queryKey: ['membership'], queryFn: () => api.membership() });
  const entry = useQuery({ queryKey: ['entry-code'], queryFn: () => api.entryCode() });
  const name = profile?.name ?? 'Member';
  const pass = entry.data;
  const refetchEntry = entry.refetch;
  const expiresAt = pass?.available ? pass.expiresAt : null;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!expiresAt) return;
    const delay = msUntilRefresh(expiresAt, Date.now());
    if (delay === 0) {
      refetchEntry();
      return;
    }
    const timer = setTimeout(() => refetchEntry(), delay);
    return () => clearTimeout(timer);
  }, [expiresAt, refetchEntry]);

  const expired = pass?.available ? isEntryCodeExpired(pass.expiresAt, now) : false;
  const refreshing = membership.isRefetching || entry.isRefetching;

  return (
    <Screen
      kicker={timeGreeting(new Date())}
      title={firstName(name)}
      tabInset
      refreshing={refreshing}
      onRefresh={() => {
        membership.refetch();
        entry.refetch();
      }}
    >
      <View style={styles.stack}>
        {membership.isLoading ? <LoadingSkeleton lines={1} height={160} /> : null}
        {membership.isError ? <ErrorState error={membership.error} onRetry={() => membership.refetch()} /> : null}
        {membership.data ? <MembershipCard membership={membership.data} gymName={profile?.gymName} /> : null}

        {entry.isLoading ? <LoadingSkeleton lines={1} height={220} /> : null}
        {entry.isError ? (
          <ErrorState title="Could not load your entry code" error={entry.error} onRetry={() => entry.refetch()} />
        ) : null}
        {pass && !pass.available ? (
          <Card>
            <AppText variant="cardTitle">Entry unavailable</AppText>
            <AppText variant="body" color={colors.muted}>
              {entryUnavailableMessage(pass.reason)}
            </AppText>
          </Card>
        ) : null}
        {pass?.available && !expired ? (
          <QRDisplay contained payload={pass.payload} expiresAt={pass.expiresAt} nowMs={now} />
        ) : null}
        {pass?.available && expired ? <LoadingSkeleton lines={1} height={180} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.lg,
  },
});
