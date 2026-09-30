import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PagedList } from '@/src/components/PagedList';
import { AppText } from '@/src/components/ui/AppText';
import { Screen } from '@/src/components/ui/Screen';
import { SearchField } from '@/src/components/ui/SearchField';
import { StatusPill } from '@/src/components/ui/StatusPill';
import { useDebouncedValue } from '@/src/hooks/useDebouncedValue';
import { formatMoney } from '@/src/lib/format';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import type { Product } from '@/src/types/api';
import { colors, space } from '@/src/theme/tokens';

export default function ShopScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query);
  const cart = useQuery({ queryKey: ['cart'], queryFn: () => api.cart() });
  const products = useInfiniteQuery({
    queryKey: ['products', debounced],
    queryFn: ({ pageParam }) => api.products(pageParam, debounced || null),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const count = cart.data?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <Screen
      title="Shop"
      kicker="Supplements"
      scroll={false}
      tabInset
      trailing={
        <Pressable accessibilityRole="button" accessibilityLabel={`Cart, ${count} items`} onPress={() => router.push('/(member)/cart')} style={styles.cart}>
          <AppText variant="label">Cart {count}</AppText>
        </Pressable>
      }
    >
      <SearchField value={query} onChangeText={setQuery} placeholder="Search supplements" />
      <View style={styles.list}>
        <PagedList
          data={pageItems(products.data?.pages)}
          keyExtractor={(item) => item.id}
          isLoading={products.isLoading}
          isError={products.isError}
          error={products.error}
          onRetry={() => products.refetch()}
          emptyTitle={debounced ? 'No matching products' : 'No products yet'}
          emptyBody={debounced ? 'Try a different search.' : 'Supplements published by the gym will appear here.'}
          isFetchingNextPage={products.isFetchingNextPage}
          refreshing={products.isRefetching}
          onRefresh={() => products.refetch()}
          onEndReached={() => {
            if (products.hasNextPage) products.fetchNextPage();
          }}
          renderItem={({ item }) => (
            <ProductRow product={item} onPress={() => router.push(`/(member)/product/${item.id}`)} />
          )}
        />
      </View>
    </Screen>
  );
}

function ProductRow({ product, onPress }: { product: Product; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={product.name} onPress={onPress} style={styles.row}>
      <View style={styles.copy}>
        <AppText variant="cardTitle">{product.name}</AppText>
        <AppText variant="caption">{formatMoney(product.price, product.currencyCode)}</AppText>
      </View>
      <StatusPill
        label={product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        tone={product.stock > 0 ? 'success' : 'danger'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cart: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
    marginTop: space.md,
  },
  row: {
    minHeight: 72,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
});
