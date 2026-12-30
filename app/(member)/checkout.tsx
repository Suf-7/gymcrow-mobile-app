import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Choice, PaymentChoice, paymentReady } from '@/src/components/PaymentChoice';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { PaymentStatus } from '@/src/components/ui/PaymentStatus';
import { Screen } from '@/src/components/ui/Screen';
import { createIdempotencyKey, reuseIdempotencyKey } from '@/src/lib/idempotency';
import { formatMoney } from '@/src/lib/format';
import { amountAfterOffer, selectableOffers } from '@/src/lib/offers';
import { toUserMessage } from '@/src/lib/errors';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import type { Order } from '@/src/types/api';

export default function CheckoutScreen() {
  const queryClient = useQueryClient();
  const idempotencyKey = useRef(createIdempotencyKey(() => Crypto.randomUUID()));
  const [offerId, setOfferId] = useState<string | null>(null);
  const [methodId, setMethodId] = useState<string | null>(null);
  const [reference, setReference] = useState('');
  const [result, setResult] = useState<Order | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const cart = useQuery({ queryKey: ['cart'], queryFn: () => api.cart() });
  const offers = useQuery({ queryKey: ['offers'], queryFn: () => api.offers() });
  const options = useQuery({ queryKey: ['payment-options'], queryFn: () => api.paymentOptions() });
  const manual = options.data?.orders ?? [];
  const methods = useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => api.paymentMethods(),
    enabled: options.data?.cards ?? false,
  });
  const eligible = selectableOffers(offers.data ?? [], new Date());
  const offer = eligible.find((item) => item.id === offerId);
  const place = useMutation({
    mutationFn: () => {
      if (!methodId) throw new Error('Choose a payment method.');
      return api.placeOrder({
        offerId,
        paymentMethodId: methodId,
        reference: manual.some((item) => item.id === methodId && item.needsReference) ? reference.trim() : null,
        idempotencyKey: reuseIdempotencyKey(idempotencyKey.current),
      });
    },
    onSuccess: (order) => {
      setResult(order);
      setFormError(null);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
    },
    onError: (error) => setFormError(toUserMessage(error)),
  });

  return (
    <Screen title="Checkout" kicker="Shop" back={<BackButton />}>
      {cart.isLoading || options.isLoading ? <LoadingSkeleton lines={2} /> : null}
      {cart.isError ? <ErrorState error={cart.error} onRetry={() => cart.refetch()} /> : null}
      {options.isError ? <ErrorState error={options.error} onRetry={() => options.refetch()} /> : null}
      {result ? (
        <View style={styles.stack}>
          <AppText variant="cardTitle">Order placed</AppText>
          <PaymentStatus status={result.paymentStatus} />
          <AppText variant="metricLarge">{formatMoney(result.total, result.currencyCode)}</AppText>
          <AppText variant="body" color={colors.muted}>
            {result.paymentStatus === 'failed'
              ? 'The payment failed. You can retry this order without being charged twice.'
              : result.paymentStatus === 'pending'
                ? 'Your gym confirms the payment and prepares your order. Follow it under Account, Orders.'
                : 'We will update fulfilment as the gym prepares it.'}
          </AppText>
          {result.paymentStatus === 'failed' ? (
            <AppButton label="Retry payment" loading={place.isPending} onPress={() => place.mutate()} />
          ) : null}
        </View>
      ) : null}
      {!result && cart.data && options.data ? (
        <View style={styles.stack}>
          {cart.data.items.map((item) => (
            <AppText key={item.productId} variant="body">
              {item.quantity} × {item.name}
            </AppText>
          ))}
          <AppText variant="metricLarge">
            {formatMoney(amountAfterOffer(cart.data.total, offer), cart.data.currencyCode)}
          </AppText>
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
          <PaymentChoice
            options={manual}
            cards={methods.data ?? []}
            selected={methodId}
            onSelect={setMethodId}
            reference={reference}
            onReference={setReference}
          />
          {formError ? (
            <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
              {formError}
            </AppText>
          ) : null}
          <AppButton
            label={place.isError ? 'Try again' : 'Place order'}
            loading={place.isPending}
            disabled={!paymentReady(manual, methodId, reference) || cart.data.items.length === 0}
            onPress={() => place.mutate()}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
});
