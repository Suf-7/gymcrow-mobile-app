import type { EntryUnavailableReason } from '@/src/types/api';

export const QR_REFRESH_BUFFER_MS = 5000;

const messages: Record<EntryUnavailableReason, string> = {
  membership_expired: 'Your membership has expired. Renew it before you can enter.',
  account_disabled: 'This account is disabled. Entry is blocked until it is reactivated.',
  membership_inactive: 'Your membership is not current, so entry is unavailable.',
};

export function entryUnavailableMessage(reason: EntryUnavailableReason): string {
  return messages[reason];
}

export function msUntilExpiry(expiresAt: string, nowMs: number): number {
  const expiry = Date.parse(expiresAt);
  if (Number.isNaN(expiry)) return 0;
  return Math.max(0, expiry - nowMs);
}

export function msUntilRefresh(expiresAt: string, nowMs: number, bufferMs = QR_REFRESH_BUFFER_MS): number {
  const expiry = Date.parse(expiresAt);
  if (Number.isNaN(expiry)) return 0;
  return Math.max(0, expiry - bufferMs - nowMs);
}

export function isEntryCodeExpired(expiresAt: string, nowMs: number): boolean {
  const expiry = Date.parse(expiresAt);
  return Number.isNaN(expiry) || expiry <= nowMs;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
