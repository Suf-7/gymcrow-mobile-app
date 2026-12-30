import type {
  AttendanceRecord,
  AuthResponse,
  AutopaySettings,
  CalorieEntry,
  Cart,
  DeskCheckIn,
  EntryPass,
  HealthSharing,
  Invoice,
  MemberProfile,
  MembershipSummary,
  Offer,
  Order,
  Page,
  PaymentMethod,
  PaymentOptions,
  PaymentRecord,
  PaymentSetup,
  Product,
  RegisterBody,
  WeightEntry,
  WorkoutVideo,
} from '@/src/types/api';
import { mockApi } from '@/src/services/api/mock';
import { apiRequest, withQuery } from '@/src/services/api/client';

export { ApiError, apiBaseUrl, setAccessToken, setUnauthorizedHandler } from '@/src/services/api/client';

export function isMockApi() {
  const flag = process.env.EXPO_PUBLIC_USE_MOCK?.trim().toLowerCase();
  return flag === 'true' || flag === '1';
}

const liveApi = {
  login(body: { email: string; password: string; gymId?: string }) {
    return apiRequest<AuthResponse>('/auth/login', { method: 'POST', body });
  },
  register(body: RegisterBody) {
    return apiRequest<AuthResponse>('/auth/register', { method: 'POST', body });
  },
  logout() {
    return apiRequest<void>('/auth/logout', { method: 'POST' });
  },
  forgotPassword(email: string) {
    return apiRequest<void>('/auth/password/forgot', { method: 'POST', body: { email } });
  },
  resetPassword(body: { token: string; password: string }) {
    return apiRequest<void>('/auth/password/reset', { method: 'POST', body });
  },
  me() {
    return apiRequest<MemberProfile>('/me', { timeoutMs: 10_000 });
  },
  updateMe(body: { name: string; email: string; phone: string }) {
    return apiRequest<MemberProfile>('/me', { method: 'PATCH', body });
  },
  deleteMe(password: string) {
    return apiRequest<void>('/me', { method: 'DELETE', body: { password } });
  },
  membership() {
    return apiRequest<MembershipSummary>('/me/membership');
  },
  entryCode() {
    return apiRequest<EntryPass>('/me/entry-code');
  },
  deskCheckIn(body: { id: string; code: string; scannedAt: string; sentAt: string }) {
    return apiRequest<DeskCheckIn>('/me/check-ins', { method: 'POST', body, timeoutMs: 10_000 });
  },
  attendance(cursor: string | null) {
    return apiRequest<Page<AttendanceRecord>>(withQuery('/me/attendance', { cursor }));
  },
  invoices(cursor: string | null) {
    return apiRequest<Page<Invoice>>(withQuery('/me/invoices', { cursor }));
  },
  payments(cursor: string | null) {
    return apiRequest<Page<PaymentRecord>>(withQuery('/me/payments', { cursor }));
  },
  offers() {
    return apiRequest<Offer[]>('/me/offers');
  },
  paymentOptions() {
    return apiRequest<PaymentOptions>('/me/payment-options');
  },
  paymentMethods() {
    return apiRequest<PaymentMethod[]>('/me/payment-methods');
  },
  createPaymentSetup() {
    return apiRequest<PaymentSetup>('/me/payment-methods/setup', { method: 'POST' });
  },
  deletePaymentMethod(id: string) {
    return apiRequest<void>(`/me/payment-methods/${id}`, { method: 'DELETE' });
  },
  payInvoice(body: {
    invoiceId: string;
    paymentMethodId: string;
    offerId?: string | null;
    reference?: string | null;
    idempotencyKey: string;
  }) {
    return apiRequest<PaymentRecord>('/me/payments', {
      method: 'POST',
      body: {
        invoiceId: body.invoiceId,
        paymentMethodId: body.paymentMethodId,
        offerId: body.offerId ?? null,
        reference: body.reference ?? null,
      },
      idempotencyKey: body.idempotencyKey,
    });
  },
  autopay() {
    return apiRequest<AutopaySettings>('/me/autopay');
  },
  updateAutopay(body: { enabled: boolean; consent: boolean }) {
    return apiRequest<AutopaySettings>('/me/autopay', { method: 'PUT', body });
  },
  weights(cursor: string | null) {
    return apiRequest<Page<WeightEntry>>(withQuery('/me/health/weights', { cursor }));
  },
  createWeight(body: { recordedOn: string; weightKg: number }) {
    return apiRequest<WeightEntry>('/me/health/weights', { method: 'POST', body });
  },
  updateWeight(id: string, body: { recordedOn: string; weightKg: number }) {
    return apiRequest<WeightEntry>(`/me/health/weights/${id}`, { method: 'PATCH', body });
  },
  deleteWeight(id: string) {
    return apiRequest<void>(`/me/health/weights/${id}`, { method: 'DELETE' });
  },
  calories(cursor: string | null) {
    return apiRequest<Page<CalorieEntry>>(withQuery('/me/health/calories', { cursor }));
  },
  createCalorie(body: { recordedOn: string; food: string; calories: number }) {
    return apiRequest<CalorieEntry>('/me/health/calories', { method: 'POST', body });
  },
  updateCalorie(id: string, body: { recordedOn: string; food: string; calories: number }) {
    return apiRequest<CalorieEntry>(`/me/health/calories/${id}`, { method: 'PATCH', body });
  },
  deleteCalorie(id: string) {
    return apiRequest<void>(`/me/health/calories/${id}`, { method: 'DELETE' });
  },
  healthSharing() {
    return apiRequest<HealthSharing>('/me/health/sharing');
  },
  updateHealthSharing(body: HealthSharing) {
    return apiRequest<HealthSharing>('/me/health/sharing', { method: 'PUT', body });
  },
  products(cursor: string | null, q: string | null) {
    return apiRequest<Page<Product>>(withQuery('/products', { cursor, q }));
  },
  product(id: string) {
    return apiRequest<Product>(`/products/${id}`);
  },
  cart() {
    return apiRequest<Cart>('/me/cart');
  },
  updateCart(items: { productId: string; quantity: number }[]) {
    return apiRequest<Cart>('/me/cart', { method: 'PUT', body: { items } });
  },
  placeOrder(body: {
    offerId?: string | null;
    paymentMethodId: string;
    reference?: string | null;
    idempotencyKey: string;
  }) {
    return apiRequest<Order>('/me/orders', {
      method: 'POST',
      body: {
        offerId: body.offerId ?? null,
        paymentMethodId: body.paymentMethodId,
        reference: body.reference ?? null,
      },
      idempotencyKey: body.idempotencyKey,
    });
  },
  orders(cursor: string | null) {
    return apiRequest<Page<Order>>(withQuery('/me/orders', { cursor }));
  },
  videos(cursor: string | null, category: string | null) {
    return apiRequest<Page<WorkoutVideo>>(withQuery('/videos', { cursor, category }));
  },
  video(id: string) {
    return apiRequest<WorkoutVideo>(`/videos/${id}`);
  },
  videoCategories() {
    return apiRequest<string[]>('/videos/categories');
  },
};

export const api: typeof liveApi = isMockApi() ? mockApi : liveApi;
