import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Choice, PaymentChoice, paymentReady } from '@/src/components/PaymentChoice';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { BottomSheet } from '@/src/components/ui/BottomSheet';
import { ConfirmationDialog } from '@/src/components/ui/ConfirmationDialog';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { ListRow } from '@/src/components/ui/ListRow';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { PaymentStatus } from '@/src/components/ui/PaymentStatus';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { canEnableAutopay } from '@/src/lib/autopay';
import { toUserMessage } from '@/src/lib/errors';
import { formatDate, formatDateTime, formatMoney } from '@/src/lib/format';
import { createIdempotencyKey, reuseIdempotencyKey } from '@/src/lib/idempotency';
import { amountAfterOffer, selectableOffers } from '@/src/lib/offers';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import type { Invoice } from '@/src/types/api';

export default function BillingScreen() {
  const queryClient = useQueryClient();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [offerId, setOfferId] = useState<string | null>(null);
  const [methodId, setMethodId] = useState<string | null>(null);
  const [reference, setReference] = useState('');
  const [payError, setPayError] = useState<string | null>(null);
  const [payMessage, setPayMessage] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [autopayOpen, setAutopayOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [stopAutopay, setStopAutopay] = useState(false);
  const keyForInvoice = useRef<{ id: string; key: string } | null>(null);

  const membership = useQuery({ queryKey: ['membership'], queryFn: () => api.membership() });
  const invoices = useInfiniteQuery({
    queryKey: ['invoices'],
    queryFn: ({ pageParam }) => api.invoices(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const payments = useInfiniteQuery({
    queryKey: ['payments'],
    queryFn: ({ pageParam }) => api.payments(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const offers = useQuery({ queryKey: ['offers'], queryFn: () => api.offers() });
  const options = useQuery({ queryKey: ['payment-options'], queryFn: () => api.paymentOptions() });
  const takesCards = options.data?.cards ?? false;
  const manual = options.data?.invoices ?? [];
  const methods = useQuery({ queryKey: ['payment-methods'], queryFn: () => api.paymentMethods(), enabled: takesCards });
  const autopay = useQuery({ queryKey: ['autopay'], queryFn: () => api.autopay(), enabled: takesCards });
  const eligible = selectableOffers(offers.data ?? [], new Date());

  const offer = eligible.find((item) => item.id === offerId);

  function openInvoice(next: Invoice) {
    if (keyForInvoice.current?.id !== next.id) {
      keyForInvoice.current = { id: next.id, key: createIdempotencyKey(() => Crypto.randomUUID()) };
    }
    setPayError(null);
    setPayMessage(null);
    setOfferId(null);
    setReference('');
    setInvoice(next);
  }

  const pay = useMutation({
    mutationFn: () => {
      if (!invoice || !methodId || !keyForInvoice.current) throw new Error('Choose a payment method.');
      return api.payInvoice({
        invoiceId: invoice.id,
        paymentMethodId: methodId,
        offerId,
        reference: manual.some((item) => item.id === methodId && item.needsReference) ? reference.trim() : null,
        idempotencyKey: reuseIdempotencyKey(keyForInvoice.current.key),
      });
    },
    onSuccess: (payment) => {
      // The key belongs to this payment. A later attempt on the same invoice is a new one.
      if (payment.status !== 'failed') keyForInvoice.current = null;
      setPayMessage(
        payment.status === 'successful'
          ? 'Payment successful.'
          : payment.status === 'pending'
            ? 'Sent to your gym. It shows as paid once staff confirm the money.'
            : 'Payment failed. You can retry.',
      );
      setPayError(payment.status === 'failed' ? 'The provider did not confirm this payment.' : null);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['membership'] });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
    onMutate: () => setPayError(null),
    onError: (error) => setPayError(toUserMessage(error)),
  });

  const setup = useMutation({
    mutationFn: () => api.createPaymentSetup(),
    onSuccess: async (session) => {
      await WebBrowser.openBrowserAsync(session.url);
      methods.refetch();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.deletePaymentMethod(id),
    onSuccess: () => {
      setRemoveId(null);
      methods.refetch();
    },
  });

  const saveAutopay = useMutation({
    mutationFn: (enabled: boolean) => api.updateAutopay({ enabled, consent: enabled }),
    onSuccess: (settings) => {
      queryClient.setQueryData(['autopay'], settings);
      setAutopayOpen(false);
      setStopAutopay(false);
      setConsent(false);
    },
  });

  const invoiceRows = pageItems(invoices.data?.pages);
  const paymentRows = pageItems(payments.data?.pages);

  return (
    <Screen title="Billing" kicker="Fees" back={<BackButton />} refreshing={membership.isRefetching} onRefresh={() => {
        membership.refetch();
        invoices.refetch();
        payments.refetch();
      }}>
      {membership.isLoading ? <LoadingSkeleton lines={1} height={88} /> : null}
      {membership.isError ? <ErrorState error={membership.error} onRetry={() => membership.refetch()} /> : null}
      {membership.data ? (
        <AppText variant="metricLarge">
          {formatMoney(membership.data.amountDue, membership.data.currencyCode)} due
        </AppText>
      ) : null}

      <SectionHeader title="Invoices" />
      {invoices.isLoading ? <LoadingSkeleton lines={2} height={64} /> : null}
      {invoices.isError ? <ErrorState error={invoices.error} onRetry={() => invoices.refetch()} /> : null}
      {invoiceRows.length === 0 && invoices.isSuccess ? (
        <AppText variant="caption">No invoices yet.</AppText>
      ) : null}
      <View style={styles.list}>
        {invoiceRows.map((row) => (
          <ListRow
            key={row.id}
            title={row.number}
            subtitle={`${row.description} · due ${formatDate(row.dueOn)} · ${formatMoney(row.amountDue > 0 ? row.amountDue : row.total, row.currencyCode)}`}
            trailing={<PaymentStatus status={row.status} />}
            onPress={row.status === 'unpaid' || row.status === 'failed' ? () => openInvoice(row) : undefined}
          />
        ))}
      </View>
      {invoices.hasNextPage ? <AppButton label="More invoices" variant="soft" onPress={() => invoices.fetchNextPage()} /> : null}

      <SectionHeader title="Payment history" />
      {payments.isError ? <ErrorState error={payments.error} onRetry={() => payments.refetch()} /> : null}
      <View style={styles.list}>
        {paymentRows.map((row) => (
          <ListRow
            key={row.id}
            title={formatMoney(row.amount, row.currencyCode)}
            subtitle={row.paidAt ? formatDateTime(row.paidAt) : row.status === 'failed' ? 'Not received' : 'Waiting for your gym'}
            trailing={<PaymentStatus status={row.status} />}
          />
        ))}
      </View>
      {paymentRows.length === 0 && payments.isSuccess ? <AppText variant="caption">No payments yet.</AppText> : null}

      {takesCards ? <>
      <SectionHeader title="Cards" />
      <AppText variant="caption">Card numbers stay with the payment provider. GymCrow only keeps a token and the last four digits.</AppText>
      {(methods.data ?? []).map((method) => (
        <ListRow
          key={method.id}
          title={`${method.brand} ···· ${method.last4}`}
          subtitle={`Expires ${method.expMonth}/${method.expYear}`}
          onPress={() => setRemoveId(method.id)}
        />
      ))}
      {methods.data?.length === 0 ? <AppText variant="caption">No saved cards.</AppText> : null}
      <AppButton label="Add payment method" variant="dark" loading={setup.isPending} onPress={() => setup.mutate()} />
      {setup.isError ? <AppText variant="caption" color={colors.danger}>{toUserMessage(setup.error)}</AppText> : null}

      <SectionHeader title="Automatic payments" />
      {autopay.data ? (
        <View style={styles.stack}>
          <AppText variant="body">
            {autopay.data.enabled ? 'Automatic payments are on.' : 'Automatic payments are off.'}
          </AppText>
          <AppText variant="caption">
            {autopay.data.amount != null ? formatMoney(autopay.data.amount, autopay.data.currencyCode) : 'Amount not set'}
            {autopay.data.frequency ? ` · ${autopay.data.frequency}` : ''}
            {autopay.data.nextChargeOn ? ` · next ${formatDate(autopay.data.nextChargeOn)}` : ''}
          </AppText>
          {autopay.data.enabled ? (
            <AppButton label="Turn off automatic payments" variant="soft" onPress={() => setStopAutopay(true)} />
          ) : (
            <AppButton label="Review automatic payments" onPress={() => setAutopayOpen(true)} />
          )}
        </View>
      ) : null}
      </> : null}

      <BottomSheet visible={invoice != null} title={invoice ? `Pay ${invoice.number}` : 'Pay'} onClose={() => setInvoice(null)}>
        {invoice ? (
          <View style={styles.stack}>
            <AppText variant="metricLarge">
              {formatMoney(amountAfterOffer(invoice.amountDue, offer), invoice.currencyCode)}
            </AppText>
            {payMessage && !payError ? null : (
              <>
                {eligible.length > 0 ? (
                  <Choice label="No offer" selected={offerId == null} onPress={() => setOfferId(null)} />
                ) : null}
                {eligible.map((item) => (
                  <Choice
                    key={item.id}
                    label={`${item.discountLabel} · ${item.description}`}
                    selected={offerId === item.id}
                    onPress={() => setOfferId(item.id)}
                  />
                ))}
                {options.isLoading ? <LoadingSkeleton lines={1} height={48} /> : null}
                {options.isError ? <ErrorState error={options.error} onRetry={() => options.refetch()} /> : null}
                {options.data ? (
                  <PaymentChoice
                    options={manual}
                    cards={methods.data ?? []}
                    selected={methodId}
                    onSelect={setMethodId}
                    reference={reference}
                    onReference={setReference}
                  />
                ) : null}
              </>
            )}
            {payError ? <AppText variant="caption" color={colors.danger} accessibilityRole="alert">{payError}</AppText> : null}
            {payMessage ? <AppText variant="body">{payMessage}</AppText> : null}
            {payMessage && !payError ? (
              <AppButton label="Done" variant="dark" onPress={() => setInvoice(null)} />
            ) : manual.length > 0 || (methods.data?.length ?? 0) > 0 ? (
              <AppButton
                label={payError ? 'Try again' : manual.some((item) => item.id === methodId) ? 'I have sent the money' : 'Pay invoice'}
                loading={pay.isPending}
                disabled={!paymentReady(manual, methodId, reference)}
                onPress={() => pay.mutate()}
              />
            ) : null}
          </View>
        ) : null}
      </BottomSheet>

      <BottomSheet visible={autopayOpen} title="Automatic payments" onClose={() => setAutopayOpen(false)}>
        {autopay.data ? (
          <View style={styles.stack}>
            <AppText variant="body">
              {autopay.data.amount != null ? formatMoney(autopay.data.amount, autopay.data.currencyCode) : 'The amount is not available yet.'}{' '}
              {autopay.data.frequency ?? ''}
              {autopay.data.nextChargeOn ? `, next charge ${formatDate(autopay.data.nextChargeOn)}.` : '.'}
            </AppText>
            <Choice label="I agree to these automatic charges" selected={consent} onPress={() => setConsent((value) => !value)} />
            <AppButton
              label="Turn on"
              disabled={!canEnableAutopay({
                consent,
                amount: autopay.data.amount,
                frequency: autopay.data.frequency,
                nextChargeOn: autopay.data.nextChargeOn,
              })}
              loading={saveAutopay.isPending}
              onPress={() => saveAutopay.mutate(true)}
            />
          </View>
        ) : null}
      </BottomSheet>

      <ConfirmationDialog
        visible={removeId != null}
        title="Remove this card?"
        body="You can add it again through the payment provider."
        confirmLabel="Remove"
        destructive
        loading={remove.isPending}
        onCancel={() => setRemoveId(null)}
        onConfirm={() => {
          if (removeId) remove.mutate(removeId);
        }}
      />
      <ConfirmationDialog
        visible={stopAutopay}
        title="Stop automatic payments?"
        body="Future scheduled charges stop. Fees that are already due stay unpaid."
        confirmLabel="Turn off"
        loading={saveAutopay.isPending}
        onCancel={() => setStopAutopay(false)}
        onConfirm={() => saveAutopay.mutate(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: space.sm,
  },
  stack: {
    gap: space.md,
  },
});
