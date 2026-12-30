/// <reference types="jest" />
import { appendPage, pageItems } from '@/src/lib/pagination';
import { toUserMessage } from '@/src/lib/errors';
import { ApiError, apiBaseUrl } from '@/src/services/api/client';
import {
  entryUnavailableMessage,
  formatCountdown,
  isEntryCodeExpired,
  msUntilExpiry,
  msUntilRefresh,
} from '@/src/lib/entry';
import { amountAfterOffer, selectableOffers } from '@/src/lib/offers';
import { paymentReady } from '@/src/components/PaymentChoice';
import { canEnableAutopay, withdrawAutopay } from '@/src/lib/autopay';
import { createIdempotencyKey, reuseIdempotencyKey } from '@/src/lib/idempotency';
import { dailyCalorieTotal, groupDailyCalories, trainerCanSeeLogs } from '@/src/lib/health';
import type { AutopaySettings, Offer } from '@/src/types/api';

describe('entry QR', () => {
  const expiresAt = '2026-09-30T12:00:00.000Z';
  const expiry = Date.parse(expiresAt);

  it('refreshes a few seconds before the code expires', () => {
    expect(msUntilRefresh(expiresAt, expiry - 10_000)).toBe(5_000);
    expect(msUntilRefresh(expiresAt, expiry - 3_000)).toBe(0);
    expect(msUntilRefresh('not-a-date', expiry)).toBe(0);
  });

  it('shows the remaining time and treats an expired code as expired', () => {
    expect(formatCountdown(msUntilExpiry(expiresAt, expiry - 65_000))).toBe('1:05');
    expect(isEntryCodeExpired(expiresAt, expiry)).toBe(true);
    expect(isEntryCodeExpired(expiresAt, expiry - 1)).toBe(false);
  });

  it('explains why entry is unavailable', () => {
    expect(entryUnavailableMessage('membership_expired')).toMatch(/expired/i);
    expect(entryUnavailableMessage('account_disabled')).toMatch(/disabled/i);
    expect(entryUnavailableMessage('membership_inactive')).toMatch(/not current/i);
  });
});

describe('offers', () => {
  const offers: Offer[] = [
    {
      id: 'ok',
      description: 'Member week',
      discountLabel: '10% off', percentOff: 10,
      startsOn: '2026-09-01',
      endsOn: '2026-09-30',
      eligible: true,
    },
    {
      id: 'late',
      description: 'Expired',
      discountLabel: '5% off', percentOff: 10,
      startsOn: '2026-08-01',
      endsOn: '2026-08-31',
      eligible: true,
    },
    {
      id: 'blocked',
      description: 'Not for this member',
      discountLabel: '20% off', percentOff: 10,
      startsOn: '2026-09-01',
      endsOn: '2026-09-30',
      eligible: false,
    },
  ];

  it('keeps only eligible offers that are currently valid', () => {
    const selected = selectableOffers(offers, new Date('2026-09-30T12:00:00.000Z'));
    expect(selected.map((offer) => offer.id)).toEqual(['ok']);
  });
});

describe('autopay', () => {
  const settings: AutopaySettings = {
    enabled: true,
    amount: 4500,
    currencyCode: 'PKR',
    frequency: 'Monthly',
    nextChargeOn: '2026-10-18',
    consentedAt: '2026-09-01T00:00:00.000Z',
  };

  it('requires consent and the charge terms before enabling', () => {
    expect(
      canEnableAutopay({
        consent: true,
        amount: 4500,
        frequency: 'Monthly',
        nextChargeOn: '2026-10-18',
      }),
    ).toBe(true);
    expect(
      canEnableAutopay({
        consent: false,
        amount: 4500,
        frequency: 'Monthly',
        nextChargeOn: '2026-10-18',
      }),
    ).toBe(false);
  });

  it('stops future charges without clearing the recorded terms', () => {
    const next = withdrawAutopay(settings);
    expect(next.enabled).toBe(false);
    expect(next.consentedAt).toBeNull();
    expect(next.amount).toBe(4500);
  });
});

describe('idempotency', () => {
  it('reuses the same key when a payment is retried', () => {
    const created = createIdempotencyKey(() => 'pay-1');
    expect(reuseIdempotencyKey(created)).toBe('pay-1');
    expect(reuseIdempotencyKey(created)).toBe(created);
  });
});

describe('health privacy', () => {
  it('hides logs from the trainer until the member shares them', () => {
    expect(trainerCanSeeLogs(false)).toBe(false);
    expect(trainerCanSeeLogs(true)).toBe(true);
  });

  it('totals calories for a day', () => {
    const entries = [
      { id: '1', recordedOn: '2026-09-30', food: 'Oats', calories: 300 },
      { id: '2', recordedOn: '2026-09-30', food: 'Rice', calories: 500 },
      { id: '3', recordedOn: '2026-09-29', food: 'Eggs', calories: 200 },
    ];
    expect(dailyCalorieTotal(entries, '2026-09-30')).toBe(800);
    expect(groupDailyCalories(entries)[0]).toEqual({ day: '2026-09-30', total: 800 });
  });
});

describe('pagination and errors', () => {
  it('appends a page and keeps the next cursor', () => {
    const page = appendPage([{ id: '1' }], { items: [{ id: '2' }], nextCursor: 'cursor-2' });
    expect(page.items.map((item) => item.id)).toEqual(['1', '2']);
    expect(page.nextCursor).toBe('cursor-2');
    expect(pageItems([page, { items: [{ id: '3' }], nextCursor: null }]).map((item) => item.id)).toEqual([
      '1',
      '2',
      '3',
    ]);
  });

  it('maps a missing API and request failures to readable errors', () => {
    const previous = process.env.EXPO_PUBLIC_API_URL;
    delete process.env.EXPO_PUBLIC_API_URL;
    expect(() => apiBaseUrl()).toThrow(ApiError);
    try {
      apiBaseUrl();
    } catch (error) {
      expect(toUserMessage(error)).toMatch(/EXPO_PUBLIC_API_URL/);
    }
    expect(toUserMessage(new ApiError('Network error. Check your connection and try again.', 0, 'network'))).toMatch(
      /Network error/,
    );
    process.env.EXPO_PUBLIC_API_URL = previous;
  });
});

describe('paying the gym directly', () => {
  const raast = { id: 'raast', label: 'Raast', instructions: 'Send it.', needsReference: true };
  const cash = { id: 'cash', label: 'Desk', instructions: 'Pay later.', needsReference: false };

  it('shows the amount to send after an offer, rounded like the server', () => {
    const offer = { id: 'o', description: '', discountLabel: '', percentOff: 15, startsOn: '', endsOn: '', eligible: true };
    expect(amountAfterOffer(8000, undefined)).toBe(8000);
    expect(amountAfterOffer(8000, offer)).toBe(6800);
    expect(amountAfterOffer(99.99, offer)).toBe(84.99);
  });

  it('needs a method, and a reference when the method asks for one', () => {
    expect(paymentReady([raast, cash], null, '')).toBe(false);
    expect(paymentReady([raast, cash], 'raast', ' 12 ')).toBe(false);
    expect(paymentReady([raast, cash], 'raast', 'TX-1234')).toBe(true);
    expect(paymentReady([raast, cash], 'cash', '')).toBe(true);
    expect(paymentReady([], 'card_1', '')).toBe(true);
  });
});
