import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { Screen } from '@/src/components/ui/Screen';
import { formatMoney } from '@/src/lib/format';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import type { Cart, CartItem } from '@/src/types/api';

export default function CartScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const cart = useQuery({ queryKey: ['cart'], queryFn: () => api.cart() });
  const update = useMutation({
    mutationFn: (items: { productId: string; quantity: number }[]) => api.updateCart(items),
    onSuccess: (next) => queryClient.setQueryData(['cart'], next),
  });

  function change(item: CartItem, quantity: number) {
    const current = cart.data;
    if (!current) return;
    const capped = Math.max(0, Math.min(quantity, item.stock));
    const items = current.items
      .map((row) => (row.productId === item.productId ? { ...row, quantity: capped } : row))
      .filter((row) => row.quantity > 0)
      .map((row) => ({ productId: row.productId, quantity: row.quantity }));
    update.mutate(items);
  }

  return (
    <Screen title="Cart" kicker="Shop" back={<BackButton />}>
      {cart.isLoading ? <LoadingSkeleton /> : null}
      {cart.isError ? <ErrorState error={cart.error} onRetry={() => cart.refetch()} /> : null}
      {cart.data && cart.data.items.length === 0 ? (
        <EmptyState title="Your cart is empty" body="Add a supplement to check out." />
      ) : null}
      {cart.data && cart.data.items.length > 0 ? (
        <View style={styles.stack}>
          {cart.data.items.map((item) => (
            <View key={item.productId} style={styles.row}>
              <View style={styles.copy}>
                <AppText variant="cardTitle">{item.name}</AppText>
                <AppText variant="caption">
                  {formatMoney(item.unitPrice, item.currencyCode)} · {item.stock} in stock
                </AppText>
              </View>
              <View style={styles.stepper}>
                <AppButton label="−" variant="soft" onPress={() => change(item, item.quantity - 1)} style={styles.step} />
                <AppText variant="label">{item.quantity}</AppText>
                <AppButton label="+" variant="soft" onPress={() => change(item, item.quantity + 1)} style={styles.step} />
              </View>
            </View>
          ))}
          <Totals cart={cart.data} />
          <AppButton label="Checkout" onPress={() => router.push('/(member)/checkout')} disabled={update.isPending} />
        </View>
      ) : null}
    </Screen>
  );
}

function Totals({ cart }: { cart: Cart }) {
  return (
    <View style={styles.totals}>
      <AppText variant="body">Discount {formatMoney(cart.discount, cart.currencyCode)}</AppText>
      <AppText variant="metricLarge">{formatMoney(cart.total, cart.currencyCode)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: space.md,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  step: {
    minWidth: 44,
  },
  totals: {
    gap: space.xs,
    marginTop: space.sm,
  },
});
