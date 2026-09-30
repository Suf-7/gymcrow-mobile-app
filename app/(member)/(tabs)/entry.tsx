import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PagedList } from '@/src/components/PagedList';
import { AppText } from '@/src/components/ui/AppText';
import { Card } from '@/src/components/ui/Card';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { ListRow } from '@/src/components/ui/ListRow';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { QRDisplay } from '@/src/components/ui/QRDisplay';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { entryUnavailableMessage, isEntryCodeExpired, msUntilRefresh } from '@/src/lib/entry';
import { formatDateTime } from '@/src/lib/format';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';

export default function EntryScreen() {
  const [now, setNow] = useState(() => Date.now());
  const entry = useQuery({ queryKey: ['entry-code'], queryFn: () => api.entryCode() });
  const history = useInfiniteQuery({
    queryKey: ['attendance'],
    queryFn: ({ pageParam }) => api.attendance(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const visits = pageItems(history.data?.pages);
  const pass = entry.data;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const refetchEntry = entry.refetch;
  const expiresAt = pass?.available ? pass.expiresAt : null;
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

  return (
    <Screen title="Entry" kicker="Attendance" scroll={false} tabInset>
      <PagedList
        data={visits}
        keyExtractor={(item) => item.id}
        isLoading={history.isLoading}
        isError={history.isError}
        error={history.error}
        onRetry={() => history.refetch()}
        emptyTitle="No check-ins yet"
        emptyBody="When reception scans your code, the visit shows up here."
        isFetchingNextPage={history.isFetchingNextPage}
        onEndReached={() => {
          if (history.hasNextPage) history.fetchNextPage();
        }}
        refreshing={history.isRefetching}
        onRefresh={() => {
          entry.refetch();
          history.refetch();
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            {entry.isLoading ? <LoadingSkeleton lines={1} height={280} /> : null}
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
              <QRDisplay payload={pass.payload} expiresAt={pass.expiresAt} nowMs={now} />
            ) : null}
            {pass?.available && expired ? <LoadingSkeleton lines={1} height={180} /> : null}
            <SectionHeader title="Check-in history" />
          </View>
        }
        renderItem={({ item }) => (
          <ListRow title={formatDateTime(item.checkedInAt)} subtitle="Checked in" />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: space.lg,
  },
});
