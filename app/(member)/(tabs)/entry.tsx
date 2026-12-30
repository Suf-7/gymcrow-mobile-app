import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckInCard } from '@/src/components/CheckInCard';
import { EntryPass } from '@/src/components/EntryPass';
import { PagedList } from '@/src/components/PagedList';
import { AppButton } from '@/src/components/ui/AppButton';
import { ListRow } from '@/src/components/ui/ListRow';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { formatDateTime } from '@/src/lib/format';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import { space } from '@/src/theme/tokens';

export default function EntryScreen() {
  const [showCode, setShowCode] = useState(false);
  const membership = useQuery({ queryKey: ['membership'], queryFn: () => api.membership() });
  const history = useInfiniteQuery({
    queryKey: ['attendance'],
    queryFn: ({ pageParam }) => api.attendance(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const visits = pageItems(history.data?.pages);
  const blocked = membership.data?.entryUnavailableReason;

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
        emptyBody="Scan the code at the front desk and your visit shows up here."
        isFetchingNextPage={history.isFetchingNextPage}
        onEndReached={() => {
          if (history.hasNextPage) history.fetchNextPage();
        }}
        refreshing={history.isRefetching}
        onRefresh={() => {
          membership.refetch();
          history.refetch();
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <CheckInCard blocked={blocked} />
            {showCode ? <EntryPass /> : null}
            {blocked ? null : (
              <AppButton
                label={showCode ? 'Hide my code' : 'Can’t scan? Show my code'}
                variant="soft"
                onPress={() => setShowCode((current) => !current)}
              />
            )}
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
