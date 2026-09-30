import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { Screen } from '@/src/components/ui/Screen';
import { StatusPill } from '@/src/components/ui/StatusPill';
import { formatMoney } from '@/src/lib/format';
import { toUserMessage } from '@/src/lib/errors';
import { api } from '@/src/services/api';
import { colors, radius, space } from '@/src/theme/tokens';
import type { Cart } from '@/src/types/api';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  const product = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.product(id),
    enabled: Boolean(id),
  });
  const add = useMutation({
    mutationFn: async () => {
      const cart = queryClient.getQueryData<Cart>(['cart']) ?? (await api.cart());
      const existing = cart.items.find((item) => item.productId === id);
      const nextQuantity = (existing?.quantity ?? 0) + 1;
      if (product.data && nextQuantity > product.data.stock) {
        throw new Error('That is all the stock available.');
      }
      const items = cart.items
        .filter((item) => item.productId !== id)
        .map((item) => ({ productId: item.productId, quantity: item.quantity }));
      items.push({ productId: id, quantity: nextQuantity });
      return api.updateCart(items);
    },
    onSuccess: (cart) => {
      queryClient.setQueryData(['cart'], cart);
      setMessage('Added to cart.');
    },
    onError: (error) => setMessage(toUserMessage(error)),
  });

  const item = product.data;

  return (
    <Screen title={item?.name ?? 'Product'} kicker="Shop" back={<BackButton />}>
      {product.isLoading ? <LoadingSkeleton lines={2} height={140} /> : null}
      {product.isError ? <ErrorState error={product.error} onRetry={() => product.refetch()} /> : null}
      {item ? (
        <View style={styles.stack}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.image} accessibilityLabel={item.name} />
          ) : (
            <View style={styles.image} />
          )}
          <AppText variant="metricLarge">{formatMoney(item.price, item.currencyCode)}</AppText>
          <StatusPill
            label={item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
            tone={item.stock > 0 ? 'success' : 'danger'}
          />
          <AppText variant="body" color={colors.muted}>
            {item.description}
          </AppText>
          <AppButton
            label={item.stock > 0 ? 'Add to cart' : 'Out of stock'}
            disabled={item.stock <= 0}
            loading={add.isPending}
            onPress={() => add.mutate()}
          />
          {message ? <AppText variant="caption">{message}</AppText> : null}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.lg,
  },
  image: {
    height: 180,
    borderRadius: radius.card,
    backgroundColor: '#E6E9E2',
  },
});
