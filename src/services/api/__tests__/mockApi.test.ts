/// <reference types="jest" />
import { setAccessToken } from '@/src/services/api/client';
import { mockApi, resetMockState } from '@/src/services/api/mock';

describe('member mock seed', () => {
  beforeEach(() => {
    resetMockState();
    setAccessToken(null);
  });

  it('signs in the demo member and rejects a bad password', async () => {
    const session = await mockApi.login({ email: 'member@gymcrow.test', password: 'member123' });
    expect(session.profile.name).toBe('Maya Chen');
    expect(session.profile.memberCode).toBe('GF-1042');
    await expect(mockApi.login({ email: 'member@gymcrow.test', password: 'wrong-pass' })).rejects.toMatchObject({
      code: 'invalid_credentials',
    });
  });

  it('marks the disabled demo account', async () => {
    const session = await mockApi.login({ email: 'disabled@gymcrow.test', password: 'member123' });
    expect(session.profile.accountStatus).toBe('disabled');
  });

  it('pages invoices and pays one invoice once', async () => {
    const session = await mockApi.login({ email: 'member@gymcrow.test', password: 'member123' });
    setAccessToken(session.token);
    const first = await mockApi.invoices(null);
    expect(first.items).toHaveLength(5);
    expect(first.nextCursor).toBe('5');
    const second = await mockApi.invoices(first.nextCursor);
    expect(second.items.map((invoice) => invoice.number)).toEqual(['INV-1003', 'INV-1002']);

    const paid = await mockApi.payInvoice({
      invoiceId: 'inv_1008',
      paymentMethodId: 'pm_visa',
      offerId: 'offer_autumn',
      idempotencyKey: 'pay-once',
    });
    const again = await mockApi.payInvoice({
      invoiceId: 'inv_1008',
      paymentMethodId: 'pm_visa',
      offerId: 'offer_autumn',
      idempotencyKey: 'pay-once',
    });
    expect(paid.amount).toBe(7200);
    expect(again.id).toBe(paid.id);
    const membership = await mockApi.membership();
    expect(membership.amountDue).toBe(1500);
  });

  it('issues a short-lived entry code and filters the shop', async () => {
    const session = await mockApi.login({ email: 'member@gymcrow.test', password: 'member123' });
    setAccessToken(session.token);
    const pass = await mockApi.entryCode();
    expect(pass.available).toBe(true);
    if (pass.available) {
      expect(Date.parse(pass.expiresAt)).toBeGreaterThan(Date.now());
      expect(pass.payload.startsWith('GF-1042:')).toBe(true);
    }
    const cart = await mockApi.cart();
    expect(cart.items[0]?.name).toBe('Creatine monohydrate');
    const search = await mockApi.products(null, 'whey');
    expect(search.items.map((product) => product.id)).toEqual(['prod_whey']);
  });
});
