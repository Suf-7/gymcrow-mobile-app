import { StatusPill, PillTone } from '@/src/components/ui/StatusPill';
import type { FulfilmentStatus, InvoiceStatus, PaymentState } from '@/src/types/api';

const paymentTones: Record<PaymentState | InvoiceStatus, { label: string; tone: PillTone }> = {
  successful: { label: 'Paid', tone: 'success' },
  paid: { label: 'Paid', tone: 'success' },
  pending: { label: 'Pending', tone: 'info' },
  failed: { label: 'Payment failed', tone: 'danger' },
  unpaid: { label: 'Payment due', tone: 'warning' },
};

const fulfilmentTones: Record<FulfilmentStatus, { label: string; tone: PillTone }> = {
  pending: { label: 'Pending', tone: 'info' },
  processing: { label: 'Processing', tone: 'warning' },
  fulfilled: { label: 'Fulfilled', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export function PaymentStatus({ status }: { status: PaymentState | InvoiceStatus }) {
  const tone = paymentTones[status];
  return <StatusPill label={tone.label} tone={tone.tone} />;
}

export function FulfilmentPill({ status }: { status: FulfilmentStatus }) {
  const tone = fulfilmentTones[status];
  return <StatusPill label={tone.label} tone={tone.tone} />;
}
