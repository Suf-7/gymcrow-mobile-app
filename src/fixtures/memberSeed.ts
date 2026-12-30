import type {
  AttendanceRecord,
  AutopaySettings,
  CalorieEntry,
  CartItem,
  Invoice,
  MemberProfile,
  MembershipSummary,
  Offer,
  Order,
  PaymentMethod,
  PaymentRecord,
  Product,
  WeightEntry,
  WorkoutVideo,
} from '@/src/types/api';

export const DEMO_PASSWORD = 'member123';
export const DEMO_RESET_TOKEN = 'demo-reset';

export const activeMember: MemberProfile = {
  id: 'mem_maya',
  memberCode: 'GF-1042',
  name: 'Maya Chen',
  email: 'member@gymflow.test',
  phone: '+1 555 014 2048',
  accountStatus: 'active',
  assignedTrainerName: 'Jordan Hale',
  gymName: 'GymFlow Demo',
  standalone: false,
};

export const disabledMember: MemberProfile = {
  id: 'mem_alex',
  memberCode: 'GF-1088',
  name: 'Alex Rivera',
  email: 'disabled@gymflow.test',
  phone: '+1 555 014 2090',
  accountStatus: 'disabled',
  assignedTrainerName: null,
  gymName: 'GymFlow Demo',
  standalone: false,
};

export const demoAccounts = [
  { email: activeMember.email, password: DEMO_PASSWORD, profile: activeMember },
  { email: disabledMember.email, password: DEMO_PASSWORD, profile: disabledMember },
];

function isoDaysAgo(days: number, hour = 15): string {
  const date = new Date(Date.UTC(2026, 8, 30 - days, hour, 10, 0));
  return date.toISOString();
}

function dateDaysAgo(days: number): string {
  return isoDaysAgo(days).slice(0, 10);
}

export const membershipSeed: MembershipSummary = {
  planName: 'Unlimited monthly',
  status: 'active',
  startsOn: '2026-01-06',
  expiresOn: '2027-01-06',
  amountDue: 8000,
  currencyCode: 'PKR',
  nextDueOn: '2026-10-06',
  entryAvailable: true,
  entryUnavailableReason: null,
};

export const invoiceSeed: Invoice[] = [
  {
    id: 'inv_1008',
    number: 'INV-1008',
    issuedOn: '2026-09-06',
    dueOn: '2026-10-06',
    total: 8000,
    amountDue: 8000,
    currencyCode: 'PKR',
    status: 'unpaid',
    description: 'Unlimited monthly',
  },
  {
    id: 'inv_1007',
    number: 'INV-1007',
    issuedOn: '2026-08-06',
    dueOn: '2026-08-20',
    total: 8000,
    amountDue: 0,
    currencyCode: 'PKR',
    status: 'paid',
    description: 'Unlimited monthly',
  },
  {
    id: 'inv_1006',
    number: 'INV-1006',
    issuedOn: '2026-07-06',
    dueOn: '2026-07-20',
    total: 8000,
    amountDue: 0,
    currencyCode: 'PKR',
    status: 'paid',
    description: 'Unlimited monthly',
  },
  {
    id: 'inv_1005',
    number: 'INV-1005',
    issuedOn: '2026-06-06',
    dueOn: '2026-06-20',
    total: 1500,
    amountDue: 1500,
    currencyCode: 'PKR',
    status: 'failed',
    description: 'Guest pass add-on',
  },
  {
    id: 'inv_1004',
    number: 'INV-1004',
    issuedOn: '2026-05-06',
    dueOn: '2026-05-20',
    total: 8000,
    amountDue: 0,
    currencyCode: 'PKR',
    status: 'paid',
    description: 'Unlimited monthly',
  },
  {
    id: 'inv_1003',
    number: 'INV-1003',
    issuedOn: '2026-04-06',
    dueOn: '2026-04-20',
    total: 8000,
    amountDue: 0,
    currencyCode: 'PKR',
    status: 'paid',
    description: 'Unlimited monthly',
  },
  {
    id: 'inv_1002',
    number: 'INV-1002',
    issuedOn: '2026-03-06',
    dueOn: '2026-03-20',
    total: 8000,
    amountDue: 0,
    currencyCode: 'PKR',
    status: 'pending',
    description: 'Unlimited monthly',
  },
];

export const paymentSeed: PaymentRecord[] = [
  {
    id: 'pay_1007',
    invoiceId: 'inv_1007',
    amount: 8000,
    currencyCode: 'PKR',
    status: 'successful',
    paidAt: '2026-08-08T14:12:00.000Z',
    reference: 'ch_mock_1007',
  },
  {
    id: 'pay_1006',
    invoiceId: 'inv_1006',
    amount: 8000,
    currencyCode: 'PKR',
    status: 'successful',
    paidAt: '2026-07-07T14:04:00.000Z',
    reference: 'ch_mock_1006',
  },
  {
    id: 'pay_1005',
    invoiceId: 'inv_1005',
    amount: 1500,
    currencyCode: 'PKR',
    status: 'failed',
    paidAt: null,
    reference: null,
  },
  {
    id: 'pay_1004',
    invoiceId: 'inv_1004',
    amount: 8000,
    currencyCode: 'PKR',
    status: 'successful',
    paidAt: '2026-05-08T13:40:00.000Z',
    reference: 'ch_mock_1004',
  },
  {
    id: 'pay_1003',
    invoiceId: 'inv_1003',
    amount: 8000,
    currencyCode: 'PKR',
    status: 'successful',
    paidAt: '2026-04-08T13:22:00.000Z',
    reference: 'ch_mock_1003',
  },
  {
    id: 'pay_1002',
    invoiceId: 'inv_1002',
    amount: 8000,
    currencyCode: 'PKR',
    status: 'pending',
    paidAt: null,
    reference: 'ch_mock_1002',
  },
];

export const offerSeed: Offer[] = [
  {
    id: 'offer_autumn',
    description: '10% off membership fees and supplement orders this season.',
    discountLabel: 'Autumn 10% off',
    percentOff: 10,
    startsOn: '2026-09-01',
    endsOn: '2026-12-31',
    eligible: true,
  },
  {
    id: 'offer_spring',
    description: 'A past new-member discount.',
    discountLabel: 'Spring 15% off',
    percentOff: 10,
    startsOn: '2026-03-01',
    endsOn: '2026-05-31',
    eligible: true,
  },
  {
    id: 'offer_staff',
    description: 'Staff pricing is not available on this membership.',
    discountLabel: 'Staff rate',
    percentOff: 10,
    startsOn: '2026-01-01',
    endsOn: '2026-12-31',
    eligible: false,
  },
];

export const paymentMethodSeed: PaymentMethod[] = [
  {
    id: 'pm_visa',
    brand: 'Visa',
    last4: '4242',
    expMonth: 8,
    expYear: 2028,
  },
];

export const autopaySeed: AutopaySettings = {
  enabled: false,
  amount: 8000,
  currencyCode: 'PKR',
  frequency: 'monthly',
  nextChargeOn: '2026-10-06',
  consentedAt: null,
};

export const attendanceSeed: AttendanceRecord[] = [1, 2, 4, 6, 8, 11, 14].map((days, index) => ({
  id: `att_${index + 1}`,
  checkedInAt: isoDaysAgo(days, 7 + (index % 4)),
}));

export const weightSeed: WeightEntry[] = [78.4, 78.1, 77.6, 77.4, 77.0, 76.8, 76.4].map((weightKg, index) => ({
  id: `wt_${index + 1}`,
  recordedOn: dateDaysAgo(42 - index * 6),
  weightKg,
}));

export const calorieSeed: CalorieEntry[] = [
  { id: 'cal_1', recordedOn: dateDaysAgo(0), food: 'Greek yogurt and berries', calories: 280 },
  { id: 'cal_2', recordedOn: dateDaysAgo(0), food: 'Chicken rice bowl', calories: 640 },
  { id: 'cal_3', recordedOn: dateDaysAgo(1), food: 'Oatmeal', calories: 320 },
  { id: 'cal_4', recordedOn: dateDaysAgo(1), food: 'Salmon and potatoes', calories: 710 },
  { id: 'cal_5', recordedOn: dateDaysAgo(2), food: 'Protein shake', calories: 180 },
  { id: 'cal_6', recordedOn: dateDaysAgo(3), food: 'Turkey wrap', calories: 540 },
];

export const productSeed: Product[] = [
  {
    id: 'prod_whey',
    name: 'Whey isolate',
    description: 'Vanilla whey isolate, 30 servings. Mixed in the gym café or at home.',
    imageUrl: null,
    price: 8500,
    currencyCode: 'PKR',
    stock: 14,
  },
  {
    id: 'prod_creatine',
    name: 'Creatine monohydrate',
    description: 'Unflavored creatine, 5 g per serving.',
    imageUrl: null,
    price: 4500,
    currencyCode: 'PKR',
    stock: 20,
  },
  {
    id: 'prod_electro',
    name: 'Electrolyte mix',
    description: 'Citrus electrolytes for training days.',
    imageUrl: null,
    price: 2200,
    currencyCode: 'PKR',
    stock: 9,
  },
  {
    id: 'prod_pre',
    name: 'Pre-workout',
    description: 'Berry pre-workout. One scoop before a session.',
    imageUrl: null,
    price: 5500,
    currencyCode: 'PKR',
    stock: 6,
  },
  {
    id: 'prod_omega',
    name: 'Omega-3',
    description: 'Fish oil capsules, 60 count.',
    imageUrl: null,
    price: 3200,
    currencyCode: 'PKR',
    stock: 11,
  },
  {
    id: 'prod_bar',
    name: 'Protein bar',
    description: 'Chocolate peanut bar, box of 12.',
    imageUrl: null,
    price: 2800,
    currencyCode: 'PKR',
    stock: 16,
  },
  {
    id: 'prod_shaker',
    name: 'Shaker bottle',
    description: '700 ml shaker with the GymFlow mark.',
    imageUrl: null,
    price: 1500,
    currencyCode: 'PKR',
    stock: 4,
  },
  {
    id: 'prod_gainer',
    name: 'Mass gainer',
    description: 'Temporarily out of stock at the front desk.',
    imageUrl: null,
    price: 9500,
    currencyCode: 'PKR',
    stock: 0,
  },
];

export const cartSeed: { productId: string; quantity: number }[] = [{ productId: 'prod_creatine', quantity: 1 }];

export function cartItemsFromLines(
  lines: { productId: string; quantity: number }[],
  products: Product[],
): CartItem[] {
  return lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product || line.quantity <= 0) return [];
    return [
      {
        productId: product.id,
        name: product.name,
        quantity: Math.min(line.quantity, product.stock),
        unitPrice: product.price,
        currencyCode: product.currencyCode,
        stock: product.stock,
      },
    ];
  });
}

export const orderSeed: Order[] = [
  {
    id: 'ord_220',
    placedAt: isoDaysAgo(12, 16),
    total: 8500,
    currencyCode: 'PKR',
    paymentStatus: 'successful',
    fulfilmentStatus: 'fulfilled',
    items: [{ name: 'Whey isolate', quantity: 1 }],
  },
  {
    id: 'ord_214',
    placedAt: isoDaysAgo(27, 11),
    total: 6700,
    currencyCode: 'PKR',
    paymentStatus: 'successful',
    fulfilmentStatus: 'fulfilled',
    items: [
      { name: 'Electrolyte mix', quantity: 1 },
      { name: 'Creatine monohydrate', quantity: 1 },
    ],
  },
  {
    id: 'ord_208',
    placedAt: isoDaysAgo(40, 18),
    total: 5500,
    currencyCode: 'PKR',
    paymentStatus: 'failed',
    fulfilmentStatus: 'cancelled',
    items: [{ name: 'Pre-workout', quantity: 1 }],
  },
  {
    id: 'ord_201',
    placedAt: isoDaysAgo(55, 13),
    total: 2800,
    currencyCode: 'PKR',
    paymentStatus: 'successful',
    fulfilmentStatus: 'processing',
    items: [{ name: 'Protein bar', quantity: 1 }],
  },
  {
    id: 'ord_196',
    placedAt: isoDaysAgo(70, 15),
    total: 3200,
    currencyCode: 'PKR',
    paymentStatus: 'successful',
    fulfilmentStatus: 'fulfilled',
    items: [{ name: 'Omega-3', quantity: 1 }],
  },
  {
    id: 'ord_188',
    placedAt: isoDaysAgo(88, 12),
    total: 1500,
    currencyCode: 'PKR',
    paymentStatus: 'successful',
    fulfilmentStatus: 'fulfilled',
    items: [{ name: 'Shaker bottle', quantity: 1 }],
  },
];

export const videoSeed: WorkoutVideo[] = [
  {
    id: 'vid_push',
    title: 'Push day — chest and shoulders',
    description: 'Bench, overhead press, and a short finisher. Published for members.',
    category: 'Push',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
  },
  {
    id: 'vid_pull',
    title: 'Pull day — back and arms',
    description: 'Rows, pulldowns, and curls at a steady pace.',
    category: 'Pull',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
  },
  {
    id: 'vid_legs',
    title: 'Legs — squat and hinge',
    description: 'Squat pattern, hinge pattern, and walking lunges.',
    category: 'Legs',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=aclHkVaku9U',
  },
  {
    id: 'vid_cond',
    title: 'Conditioning — 20 minutes',
    description: 'Intervals you can do on a bike or rower.',
    category: 'Conditioning',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=ml6cT4AZdqI',
  },
  {
    id: 'vid_core',
    title: 'Core finisher',
    description: 'A short core circuit after your main session.',
    category: 'Conditioning',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=DHD1-2P94DI',
  },
  {
    id: 'vid_mobility',
    title: 'Mobility before you lift',
    description: 'Hips, shoulders, and thoracic rotation.',
    category: 'Mobility',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=sTxC3J3gQEU',
  },
  {
    id: 'vid_push2',
    title: 'Push day — accessories',
    description: 'Flyes, lateral raises, and triceps work.',
    category: 'Push',
    thumbnailUrl: null,
    streamUrl: 'https://www.youtube.com/watch?v=UBMk30rjy0o',
  },
];

export const videoCategories = ['Push', 'Pull', 'Legs', 'Conditioning', 'Mobility'];

export const PAGE_SIZE = 5;
