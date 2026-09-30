import type { AccountStatus, FulfilmentStatus, InvoiceStatus, MembershipStatus, PaymentState } from '@/src/types/api';
import type { PillTone } from '@/src/components/ui/StatusPill';

export function accountTone(status: AccountStatus): { label: string; tone: PillTone } {
  if (status === 'disabled') return { label: 'Disabled', tone: 'danger' };
  return { label: 'Active', tone: 'success' };
}

export function membershipTone(status: MembershipStatus): { label: string; tone: PillTone } {
  if (status === 'expired') return { label: 'Expired', tone: 'danger' };
  if (status === 'inactive') return { label: 'Inactive', tone: 'info' };
  return { label: 'Active', tone: 'success' };
}

export function invoiceLabel(status: InvoiceStatus | PaymentState): string {
  if (status === 'paid' || status === 'successful') return 'Paid';
  if (status === 'failed') return 'Payment failed';
  if (status === 'pending') return 'Pending';
  return 'Payment due';
}

export function fulfilmentLabel(status: FulfilmentStatus): string {
  if (status === 'fulfilled') return 'Fulfilled';
  if (status === 'processing') return 'Processing';
  if (status === 'cancelled') return 'Cancelled';
  return 'Pending';
}
