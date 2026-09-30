import { useInfiniteQuery } from '@tanstack/react-query';
import { PagedList } from '@/src/components/PagedList';
import { BackButton } from '@/src/components/ui/BackButton';
import { FulfilmentPill, PaymentStatus } from '@/src/components/ui/PaymentStatus';
import { Screen } from '@/src/components/ui/Screen';
import { ListRow } from '@/src/components/ui/ListRow';
import { formatDateTime, formatMoney } from '@/src/lib/format';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import { View } from 'react-native';

export default function OrdersScreen() {
  const orders = useInfiniteQuery({
    queryKey: ['orders'],
    queryFn: ({ pageParam }) => api.orders(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  return (
    <Screen title="Orders" kicker="Shop" back={<BackButton />} scroll={false}>
      <PagedList
        data={pageItems(orders.data?.pages)}
        keyExtractor={(item) => item.id}
        isLoading={orders.isLoading}
        isError={orders.isError}
        error={orders.error}
        onRetry={() => orders.refetch()}
        emptyTitle="No orders yet"
        emptyBody="Supplements you buy will show payment and fulfilment here."
        isFetchingNextPage={orders.isFetchingNextPage}
        refreshing={orders.isRefetching}
        onRefresh={() => orders.refetch()}
        onEndReached={() => {
          if (orders.hasNextPage) orders.fetchNextPage();
        }}
        renderItem={({ item }) => (
          <ListRow
            title={formatMoney(item.total, item.currencyCode)}
            subtitle={`${formatDateTime(item.placedAt)} · ${item.items.map((line) => `${line.quantity} ${line.name}`).join(', ')}`}
            trailing={
              <View style={{ gap: 6 }}>
                <PaymentStatus status={item.paymentStatus} />
                <FulfilmentPill status={item.fulfilmentStatus} />
              </View>
            }
          />
        )}
      />
    </Screen>
  );
}
