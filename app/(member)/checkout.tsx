import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { PaymentStatus } from '@/src/components/ui/PaymentStatus';
import { Screen } from '@/src/components/ui/Screen';
import { createIdempotencyKey, reuseIdempotencyKey } from '@/src/lib/idempotency';
import { formatMoney } from '@/src/lib/format';
import { selectableOffers } from '@/src/lib/offers';
import { toUserMessage } from '@/src/lib/errors';
import { api } from '@/src/services/api';
import { colors, radius, space } from '@/src/theme/tokens';
import type { Order } from '@/src/types/api';

export default function CheckoutScreen() {
  const queryClient = useQueryClient();
  const idempotencyKey = useRef(createIdempotencyKey(() => Crypto.randomUUID()));
  const [offerId, setOfferId] = useState<string | null>(null);
  const [methodId, setMethodId] = useState<string | null>(null);
  const [result, setResult] = useState<Order | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const cart = useQuery({ queryKey: ['cart'], queryFn: () => api.cart() });
  const offers = useQuery({ queryKey: ['offers'], queryFn: () => api.offers() });
  const methods = useQuery({ queryKey: ['payment-methods'], queryFn: () => api.paymentMethods() });
  const eligible = selectableOffers(offers.data ?? [], new Date());
  const place = useMutation({
    mutationFn: () => {
      if (!methodId) throw new Error('Choose a payment method.');
      return api.placeOrder({
        offerId,
        paymentMethodId: methodId,
        idempotencyKey: reuseIdempotencyKey(idempotencyKey.current),
      });
    },
    onSuccess: (order) => {
      setResult(order);
      setFormError(null);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error) => setFormError(toUserMessage(error)),
  });

  return (
    <Screen title="Checkout" kicker="Shop" back={<BackButton />}>
      {cart.isLoading || methods.isLoading ? <LoadingSkeleton lines={2} /> : null}
      {cart.isError ? <ErrorState error={cart.error} onRetry={() => cart.refetch()} /> : null}
      {result ? (
        <View style={styles.stack}>
          <AppText variant="cardTitle">Order placed</AppText>
          <PaymentStatus status={result.paymentStatus} />
          <AppText variant="metricLarge">{formatMoney(result.total, result.currencyCode)}</AppText>
          <AppText variant="body" color={colors.muted}>
            {result.paymentStatus === 'failed'
              ? 'The payment failed. You can retry this order without being charged twice.'
              : 'We will update fulfilment as the gym prepares it.'}
          </AppText>
          {result.paymentStatus === 'failed' ? (
            <AppButton label="Retry payment" loading={place.isPending} onPress={() => place.mutate()} />
          ) : null}
        </View>
      ) : null}
      {!result && cart.data ? (
        <View style={styles.stack}>
          {cart.data.items.map((item) => (
            <AppText key={item.productId} variant="body">
              {item.quantity} × {item.name}
            </AppText>
          ))}
          <AppText variant="caption">Discount {formatMoney(cart.data.discount, cart.data.currencyCode)}</AppText>
          <AppText variant="metricLarge">{formatMoney(cart.data.total, cart.data.currencyCode)}</AppText>
          <AppText variant="sectionTitle">Offer</AppText>
          <Choice label="No offer" selected={offerId == null} onPress={() => setOfferId(null)} />
          {eligible.map((offer) => (
            <Choice
              key={offer.id}
              label={`${offer.discountLabel} · ${offer.description}`}
              selected={offerId === offer.id}
              onPress={() => setOfferId(offer.id)}
            />
          ))}
          {eligible.length === 0 ? <AppText variant="caption">No eligible offers right now.</AppText> : null}
          <AppText variant="sectionTitle">Payment method</AppText>
          {(methods.data ?? []).map((method) => (
            <Choice
              key={method.id}
              label={`${method.brand} ···· ${method.last4}`}
              selected={methodId === method.id}
              onPress={() => setMethodId(method.id)}
            />
          ))}
          {methods.data?.length === 0 ? (
            <AppText variant="caption">Add a card from Billing before you pay. GymFlow never stores the card number.</AppText>
          ) : null}
          {formError ? (
            <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
              {formError}
            </AppText>
          ) : null}
          <AppButton
            label={place.isError ? 'Retry payment' : 'Pay now'}
            loading={place.isPending}
            disabled={!methodId || cart.data.items.length === 0}
            onPress={() => place.mutate()}
          />
        </View>
      ) : null}
    </Screen>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.choice, selected && styles.selected]}
    >
      <AppText variant="bodyMedium">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
  choice: {
    minHeight: 48,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  selected: {
    borderColor: colors.dark,
  },
});
