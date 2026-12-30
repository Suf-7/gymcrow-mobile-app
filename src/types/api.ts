export type AccountStatus = 'active' | 'disabled';
export type MembershipStatus = 'active' | 'expired' | 'inactive';
export type EntryUnavailableReason = 'membership_expired' | 'account_disabled' | 'membership_inactive';
export type InvoiceStatus = 'unpaid' | 'paid' | 'pending' | 'failed';
export type PaymentState = 'pending' | 'successful' | 'failed';
export type FulfilmentStatus = 'pending' | 'processing' | 'fulfilled' | 'cancelled';

export type Page<T> = {
  items: T[];
  nextCursor: string | null;
};

export type MemberProfile = {
  id: string;
  memberCode: string;
  name: string;
  email: string;
  phone: string;
  accountStatus: AccountStatus;
  assignedTrainerName: string | null;
  gymName: string;
  /** True for people using the app without a gym: workouts and health logs only. */
  standalone: boolean;
};

export type GymChoice = { id: string; name: string };

export type RegisterBody = {
  name: string;
  email: string;
  phone: string;
  password: string;
  gymCode?: string;
};

export type AuthResponse = {
  token: string;
  profile: MemberProfile;
};

export type MembershipSummary = {
  planName: string;
  status: MembershipStatus;
  startsOn: string | null;
  expiresOn: string | null;
  amountDue: number;
  currencyCode: string;
  nextDueOn: string | null;
  entryAvailable: boolean;
  entryUnavailableReason: EntryUnavailableReason | null;
};

export type EntryPass =
  | { available: true; payload: string; expiresAt: string }
  | { available: false; reason: EntryUnavailableReason };

export type AttendanceRecord = {
  id: string;
  checkedInAt: string;
};

/** A visit from scanning the front desk code. */
export type DeskCheckIn = AttendanceRecord & {
  /** True when this visit was already recorded, by this scan or one shortly before. */
  alreadyCheckedIn: boolean;
};

export type Invoice = {
  id: string;
  number: string;
  issuedOn: string;
  dueOn: string;
  total: number;
  /** What is left to pay after earlier part payments. */
  amountDue: number;
  currencyCode: string;
  status: InvoiceStatus;
  description: string;
};

export type PaymentRecord = {
  id: string;
  invoiceId: string | null;
  amount: number;
  currencyCode: string;
  status: PaymentState;
  paidAt: string | null;
  reference: string | null;
};

export type Offer = {
  id: string;
  description: string;
  discountLabel: string;
  percentOff: number;
  startsOn: string;
  endsOn: string;
  eligible: boolean;
};

export type PaymentMethod = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
};

/** A way to pay the gym directly. Staff confirm the money before it counts. */
export type PaymentOption = {
  id: string;
  label: string;
  instructions: string;
  needsReference: boolean;
};

export type PaymentOptions = {
  cards: boolean;
  invoices: PaymentOption[];
  orders: PaymentOption[];
};

export type PaymentSetup = {
  url: string;
};

export type AutopaySettings = {
  enabled: boolean;
  amount: number | null;
  currencyCode: string;
  frequency: string | null;
  nextChargeOn: string | null;
  consentedAt: string | null;
};

export type WeightEntry = {
  id: string;
  recordedOn: string;
  weightKg: number;
};

export type CalorieEntry = {
  id: string;
  recordedOn: string;
  food: string;
  calories: number;
};

export type HealthSharing = {
  sharedWithTrainer: boolean;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  price: number;
  currencyCode: string;
  stock: number;
};

export type CartItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  currencyCode: string;
  stock: number;
};

export type Cart = {
  items: CartItem[];
  discount: number;
  total: number;
  currencyCode: string;
};

export type Order = {
  id: string;
  placedAt: string;
  total: number;
  currencyCode: string;
  paymentStatus: PaymentState;
  fulfilmentStatus: FulfilmentStatus;
  items: { name: string; quantity: number }[];
};

export type WorkoutVideo = {
  id: string;
  title: string;
  description: string;
  category: string;
  thumbnailUrl: string | null;
  streamUrl: string;
};
