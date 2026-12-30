import {
  activeMember,
  attendanceSeed,
  autopaySeed,
  calorieSeed,
  cartItemsFromLines,
  cartSeed,
  DEMO_PASSWORD,
  DEMO_RESET_TOKEN,
  demoAccounts,
  invoiceSeed,
  membershipSeed,
  offerSeed,
  orderSeed,
  PAGE_SIZE,
  paymentMethodSeed,
  paymentSeed,
  productSeed,
  videoCategories,
  videoSeed,
  weightSeed,
} from '@/src/fixtures/memberSeed';
import { ApiError, getAccessToken } from '@/src/services/api/client';
import type {
  AutopaySettings,
  CalorieEntry,
  Cart,
  DeskCheckIn,
  EntryPass,
  HealthSharing,
  Invoice,
  MemberProfile,
  MembershipSummary,
  Order,
  Page,
  PaymentMethod,
  PaymentOptions,
  PaymentRecord,
  Product,
  RegisterBody,
  WeightEntry,
} from '@/src/types/api';

type MemberState = {
  profile: MemberProfile;
  membership: MembershipSummary;
  invoices: Invoice[];
  payments: PaymentRecord[];
  methods: PaymentMethod[];
  autopay: AutopaySettings;
  attendance: { id: string; checkedInAt: string }[];
  weights: WeightEntry[];
  calories: CalorieEntry[];
  sharing: HealthSharing;
  products: Product[];
  cartLines: { productId: string; quantity: number }[];
  orders: Order[];
  passwords: Map<string, string>;
};

const paymentOptions: PaymentOptions = {
  cards: true,
  invoices: [
    {
      id: 'raast',
      label: 'Raast',
      instructions: 'Send to Raast ID 0300 1234567 (GymCrow Demo), then enter the transaction reference.',
      needsReference: true,
    },
  ],
  orders: [
    { id: 'cash', label: 'Pay at the front desk', instructions: 'Pay when you visit. Staff will mark it as paid.', needsReference: false },
  ],
};

type Idempotent = PaymentRecord | Order;

let state: MemberState = createState();
const idempotency = new Map<string, Idempotent>();
let sequence = 300;

function createState(): MemberState {
  return {
    profile: { ...activeMember },
    membership: { ...membershipSeed },
    invoices: invoiceSeed.map((item) => ({ ...item })),
    payments: paymentSeed.map((item) => ({ ...item })),
    methods: paymentMethodSeed.map((item) => ({ ...item })),
    autopay: { ...autopaySeed },
    attendance: attendanceSeed.map((item) => ({ ...item })),
    weights: weightSeed.map((item) => ({ ...item })),
    calories: calorieSeed.map((item) => ({ ...item })),
    sharing: { sharedWithTrainer: false },
    products: productSeed.map((item) => ({ ...item })),
    cartLines: cartSeed.map((item) => ({ ...item })),
    orders: orderSeed.map((item) => ({ ...item, items: item.items.map((line) => ({ ...line })) })),
    passwords: new Map(demoAccounts.map((account) => [account.email, account.password])),
  };
}

export function resetMockState() {
  state = createState();
  idempotency.clear();
  sequence = 300;
}

function nextId(prefix: string) {
  sequence += 1;
  return `${prefix}_${sequence}`;
}

function pageOf<T>(items: T[], cursor: string | null): Page<T> {
  const start = cursor ? Number(cursor) : 0;
  const safeStart = Number.isFinite(start) && start > 0 ? start : 0;
  const slice = items.slice(safeStart, safeStart + PAGE_SIZE);
  const next = safeStart + PAGE_SIZE < items.length ? String(safeStart + PAGE_SIZE) : null;
  return { items: slice.map((item) => structuredClone(item)), nextCursor: next };
}

function requireMember(): MemberProfile {
  const token = getAccessToken();
  if (!token?.startsWith('mock.')) {
    throw new ApiError('Your session expired. Sign in again.', 401, 'unauthorized');
  }
  const id = token.slice('mock.'.length);
  if (id !== state.profile.id && id !== 'mem_alex') {
    throw new ApiError('Your session expired. Sign in again.', 401, 'unauthorized');
  }
  if (state.profile.accountStatus === 'disabled' || id === 'mem_alex') {
    throw new ApiError('This account is disabled. Contact the gym.', 403, 'account_disabled');
  }
  return state.profile;
}

function syncAmountDue() {
  const open = state.invoices.filter((invoice) => invoice.status === 'unpaid' || invoice.status === 'failed');
  state.membership.amountDue = open.reduce((sum, invoice) => sum + invoice.total, 0);
  state.membership.nextDueOn = open[0]?.dueOn ?? null;
}

function buildCart(offerId?: string | null): Cart {
  const items = cartItemsFromLines(state.cartLines, state.products);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = offerId === 'offer_autumn' ? Math.round(subtotal * 0.1) : 0;
  return {
    items,
    discount,
    total: Math.max(0, subtotal - discount),
    currencyCode: items[0]?.currencyCode ?? 'PKR',
  };
}

async function respond<T>(value: T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 40));
  return value;
}

export const mockApi = {
  async login(body: { email: string; password: string; gymId?: string }) {
    const email = body.email.trim().toLowerCase();
    const password = state.passwords.get(email);
    if (!password || password !== body.password) {
      throw new ApiError('Email or password is incorrect.', 401, 'invalid_credentials');
    }
    const disabled = demoAccounts.find(
      (account) => account.email === email && account.profile.accountStatus === 'disabled',
    );
    if (disabled) {
      return respond({ token: `mock.${disabled.profile.id}`, profile: { ...disabled.profile } });
    }
    if (state.profile.email !== email) {
      const active = demoAccounts.find((account) => account.email === email);
      if (!active) throw new ApiError('Email or password is incorrect.', 401, 'invalid_credentials');
      state.profile = { ...active.profile };
    }
    return respond({
      token: `mock.${state.profile.id}`,
      profile: { ...state.profile },
    });
  },

  async register(body: RegisterBody) {
    const email = body.email.trim().toLowerCase();
    if (state.passwords.has(email)) {
      throw new ApiError('An account with that email already exists. Sign in instead.', 409, 'email_in_use');
    }
    state.passwords.set(email, body.password);
    state.profile = {
      ...state.profile,
      name: body.name,
      email,
      phone: body.phone,
      assignedTrainerName: null,
      gymName: body.gymCode ? 'GymCrow Demo' : 'GymCrow Personal',
      standalone: !body.gymCode,
    };
    return respond({ token: `mock.${state.profile.id}`, profile: { ...state.profile } });
  },

  async logout() {
    requireMember();
    return respond(undefined);
  },

  async forgotPassword(email: string) {
    const known = demoAccounts.some((account) => account.email === email.trim().toLowerCase());
    if (!known) {
      throw new ApiError('No member account uses that email.', 404, 'not_found');
    }
    return respond(undefined);
  },

  async resetPassword(body: { token: string; password: string }) {
    if (body.token.trim() !== DEMO_RESET_TOKEN) {
      throw new ApiError('That reset token is invalid or expired.', 400, 'invalid_token');
    }
    if (body.password.length < 8) {
      throw new ApiError('Use at least 8 characters.', 400, 'invalid_password');
    }
    state.passwords.set(activeMember.email, body.password);
    return respond(undefined);
  },

  async me() {
    const token = getAccessToken();
    if (token === 'mock.mem_alex') {
      const disabled = demoAccounts.find((account) => account.profile.id === 'mem_alex');
      if (!disabled) throw new ApiError('Your session expired. Sign in again.', 401, 'unauthorized');
      return respond({ ...disabled.profile });
    }
    return respond({ ...requireMember() });
  },

  async updateMe(body: { name: string; email: string; phone: string }) {
    requireMember();
    const previousEmail = state.profile.email;
    const password = state.passwords.get(previousEmail) ?? DEMO_PASSWORD;
    state.profile = { ...state.profile, ...body, email: body.email.trim().toLowerCase() };
    if (previousEmail !== state.profile.email) state.passwords.delete(previousEmail);
    state.passwords.set(state.profile.email, password);
    return respond({ ...state.profile });
  },

  async deleteMe(password: string) {
    requireMember();
    if (state.passwords.get(state.profile.email) !== password) {
      throw new ApiError('That password is not correct.', 403, 'invalid_password');
    }
    state.passwords.delete(state.profile.email);
    return respond(undefined);
  },

  async membership() {
    requireMember();
    return respond({ ...state.membership });
  },

  async entryCode(): Promise<EntryPass> {
    requireMember();
    if (!state.membership.entryAvailable || state.membership.entryUnavailableReason) {
      return respond({
        available: false,
        reason: state.membership.entryUnavailableReason ?? 'membership_inactive',
      });
    }
    return respond({
      available: true,
      payload: `${state.profile.memberCode}:${Date.now().toString(36)}`,
      expiresAt: new Date(Date.now() + 45_000).toISOString(),
    });
  },

  async deskCheckIn(body: { id: string; code: string; scannedAt: string; sentAt: string }): Promise<DeskCheckIn> {
    requireMember();
    const at = Date.parse(body.scannedAt);
    const near = state.attendance.find((item) => Math.abs(Date.parse(item.checkedInAt) - at) < 2 * 3600_000);
    if (near) return respond({ ...near, alreadyCheckedIn: true });
    if (!state.membership.entryAvailable) {
      throw new ApiError('Your membership has expired. Renew it before you check in.', 409, 'membership_expired');
    }
    const visit = { id: body.id, checkedInAt: body.scannedAt };
    state.attendance.unshift(visit);
    return respond({ ...visit, alreadyCheckedIn: false });
  },

  async attendance(cursor: string | null) {
    requireMember();
    return respond(pageOf(state.attendance, cursor));
  },

  async invoices(cursor: string | null) {
    requireMember();
    return respond(pageOf(state.invoices, cursor));
  },

  async payments(cursor: string | null) {
    requireMember();
    return respond(pageOf(state.payments, cursor));
  },

  async offers() {
    requireMember();
    return respond(offerSeed.map((offer) => ({ ...offer })));
  },

  async paymentOptions() {
    requireMember();
    return respond(structuredClone(paymentOptions));
  },

  async paymentMethods() {
    requireMember();
    return respond(state.methods.map((method) => ({ ...method })));
  },

  async createPaymentSetup() {
    requireMember();
    const method: PaymentMethod = {
      id: nextId('pm'),
      brand: 'Mastercard',
      last4: '1881',
      expMonth: 4,
      expYear: 2029,
    };
    state.methods.push(method);
    return respond({ url: 'https://example.com/gymcrow-mock-card-setup' });
  },

  async deletePaymentMethod(id: string) {
    requireMember();
    state.methods = state.methods.filter((method) => method.id !== id);
    return respond(undefined);
  },

  async payInvoice(body: {
    invoiceId: string;
    paymentMethodId: string;
    offerId?: string | null;
    reference?: string | null;
    idempotencyKey: string;
  }) {
    requireMember();
    const cached = idempotency.get(body.idempotencyKey);
    if (cached && 'invoiceId' in cached) return respond({ ...cached });
    const invoice = state.invoices.find((item) => item.id === body.invoiceId);
    if (!invoice) throw new ApiError('That invoice was not found.', 404, 'not_found');
    if (invoice.status === 'paid') throw new ApiError('This invoice is already paid.', 409, 'already_paid');
    const manual = paymentOptions.invoices.some((item) => item.id === body.paymentMethodId);
    const method = state.methods.find((item) => item.id === body.paymentMethodId);
    if (!method && !manual) throw new ApiError('Choose a saved payment method.', 400, 'payment_method_required');
    if (manual && !body.reference) throw new ApiError('Enter the transaction reference.', 422, 'reference_required');
    const discount = body.offerId === 'offer_autumn' ? Math.round(invoice.total * 0.1) : 0;
    const payment: PaymentRecord = {
      id: nextId('pay'),
      invoiceId: invoice.id,
      amount: Math.max(0, invoice.total - discount),
      currencyCode: invoice.currencyCode,
      status: manual ? 'pending' : 'successful',
      paidAt: manual ? null : new Date().toISOString(),
      reference: manual ? (body.reference ?? null) : `ch_mock_${body.idempotencyKey.slice(0, 8)}`,
    };
    invoice.status = manual ? 'pending' : 'paid';
    state.payments = [payment, ...state.payments];
    syncAmountDue();
    idempotency.set(body.idempotencyKey, payment);
    return respond({ ...payment });
  },

  async autopay() {
    requireMember();
    return respond({ ...state.autopay });
  },

  async updateAutopay(body: { enabled: boolean; consent: boolean }) {
    requireMember();
    if (body.enabled) {
      if (!body.consent) throw new ApiError('Automatic payments need your consent.', 400, 'consent_required');
      state.autopay = {
        ...state.autopay,
        enabled: true,
        consentedAt: new Date().toISOString(),
      };
    } else {
      state.autopay = { ...state.autopay, enabled: false, consentedAt: null };
    }
    return respond({ ...state.autopay });
  },

  async weights(cursor: string | null) {
    requireMember();
    const sorted = [...state.weights].sort((a, b) => a.recordedOn.localeCompare(b.recordedOn));
    return respond(pageOf(sorted, cursor));
  },

  async createWeight(body: { recordedOn: string; weightKg: number }) {
    requireMember();
    const entry: WeightEntry = { id: nextId('wt'), ...body };
    state.weights.push(entry);
    return respond({ ...entry });
  },

  async updateWeight(id: string, body: { recordedOn: string; weightKg: number }) {
    requireMember();
    const entry = state.weights.find((item) => item.id === id);
    if (!entry) throw new ApiError('That weight entry was not found.', 404, 'not_found');
    Object.assign(entry, body);
    return respond({ ...entry });
  },

  async deleteWeight(id: string) {
    requireMember();
    state.weights = state.weights.filter((item) => item.id !== id);
    return respond(undefined);
  },

  async calories(cursor: string | null) {
    requireMember();
    const sorted = [...state.calories].sort((a, b) => b.recordedOn.localeCompare(a.recordedOn));
    return respond(pageOf(sorted, cursor));
  },

  async createCalorie(body: { recordedOn: string; food: string; calories: number }) {
    requireMember();
    const entry: CalorieEntry = { id: nextId('cal'), ...body };
    state.calories.push(entry);
    return respond({ ...entry });
  },

  async updateCalorie(id: string, body: { recordedOn: string; food: string; calories: number }) {
    requireMember();
    const entry = state.calories.find((item) => item.id === id);
    if (!entry) throw new ApiError('That calorie entry was not found.', 404, 'not_found');
    Object.assign(entry, body);
    return respond({ ...entry });
  },

  async deleteCalorie(id: string) {
    requireMember();
    state.calories = state.calories.filter((item) => item.id !== id);
    return respond(undefined);
  },

  async healthSharing() {
    requireMember();
    return respond({ ...state.sharing });
  },

  async updateHealthSharing(body: HealthSharing) {
    requireMember();
    state.sharing = { ...body };
    return respond({ ...state.sharing });
  },

  async products(cursor: string | null, q: string | null) {
    requireMember();
    const query = q?.trim().toLowerCase() ?? '';
    const items = query
      ? state.products.filter((product) => product.name.toLowerCase().includes(query))
      : state.products;
    return respond(pageOf(items, cursor));
  },

  async product(id: string) {
    requireMember();
    const product = state.products.find((item) => item.id === id);
    if (!product) throw new ApiError('That product was not found.', 404, 'not_found');
    return respond({ ...product });
  },

  async cart() {
    requireMember();
    return respond(buildCart());
  },

  async updateCart(items: { productId: string; quantity: number }[]) {
    requireMember();
    for (const line of items) {
      const product = state.products.find((item) => item.id === line.productId);
      if (!product) throw new ApiError('That product was not found.', 404, 'not_found');
      if (line.quantity > product.stock) throw new ApiError('That is all the stock available.', 400, 'insufficient_stock');
    }
    state.cartLines = items.filter((line) => line.quantity > 0);
    return respond(buildCart());
  },

  async placeOrder(body: {
    offerId?: string | null;
    paymentMethodId: string;
    reference?: string | null;
    idempotencyKey: string;
  }) {
    requireMember();
    const cached = idempotency.get(body.idempotencyKey);
    if (cached && 'placedAt' in cached) return respond(structuredClone(cached));
    const manual = paymentOptions.orders.some((item) => item.id === body.paymentMethodId);
    const method = state.methods.find((item) => item.id === body.paymentMethodId);
    if (!method && !manual) throw new ApiError('Choose a saved payment method.', 400, 'payment_method_required');
    const cart = buildCart(body.offerId);
    if (cart.items.length === 0) throw new ApiError('Your cart is empty.', 400, 'empty_cart');
    for (const item of cart.items) {
      const product = state.products.find((row) => row.id === item.productId);
      if (product) product.stock = Math.max(0, product.stock - item.quantity);
    }
    const order: Order = {
      id: nextId('ord'),
      placedAt: new Date().toISOString(),
      total: cart.total,
      currencyCode: cart.currencyCode,
      paymentStatus: manual ? 'pending' : 'successful',
      fulfilmentStatus: 'pending',
      items: cart.items.map((item) => ({ name: item.name, quantity: item.quantity })),
    };
    state.orders = [order, ...state.orders];
    state.cartLines = [];
    idempotency.set(body.idempotencyKey, order);
    return respond(structuredClone(order));
  },

  async orders(cursor: string | null) {
    requireMember();
    return respond(pageOf(state.orders, cursor));
  },

  async videos(cursor: string | null, category: string | null) {
    requireMember();
    const items = category ? videoSeed.filter((video) => video.category === category) : videoSeed;
    return respond(pageOf(items, cursor));
  },

  async video(id: string) {
    requireMember();
    const video = videoSeed.find((item) => item.id === id);
    if (!video) throw new ApiError('That video was not found.', 404, 'not_found');
    return respond({ ...video });
  },

  async videoCategories() {
    requireMember();
    return respond([...videoCategories]);
  },
};
