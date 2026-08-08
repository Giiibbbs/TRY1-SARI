/**
 * Behavioral seeds for named customers. The generator turns these into actual
 * Sale + CreditLedgerEntry records; every number shown in the UI (avg
 * payment days, outstanding balance, risk level) is computed from those
 * records by src/lib/risk.ts, not copied from here.
 */
export interface CreditEventSeed {
  /** Days before "today" the charge was made. */
  chargeDaysAgo: number;
  /** Basket for the charge — resolved against the catalog by the generator. */
  approxAmount: number;
  /** Days after the charge the payment lands. Omit to leave it unpaid. */
  paidAfterDays?: number;
}

export interface CustomerProfileSeed {
  name: string;
  phone: string;
  scripted: boolean;
  events: CreditEventSeed[];
}

export const NAMED_CUSTOMERS: CustomerProfileSeed[] = [
  {
    name: 'Aling Rosa',
    phone: '0917 234 5566',
    scripted: true,
    events: [
      { chargeDaysAgo: 65, approxAmount: 180, paidAfterDays: 14 },
      { chargeDaysAgo: 50, approxAmount: 210, paidAfterDays: 16 },
      { chargeDaysAgo: 34, approxAmount: 165, paidAfterDays: 15 },
      { chargeDaysAgo: 18, approxAmount: 190, paidAfterDays: 15 },
      { chargeDaysAgo: 4, approxAmount: 140 }, // still within her normal cycle, not yet due
    ],
  },
  {
    name: 'Kuya Jun',
    phone: '0918 345 6677',
    scripted: true,
    events: [
      { chargeDaysAgo: 60, approxAmount: 220, paidAfterDays: 9 },
      { chargeDaysAgo: 44, approxAmount: 250, paidAfterDays: 11 },
      { chargeDaysAgo: 28, approxAmount: 200, paidAfterDays: 10 },
      { chargeDaysAgo: 9, approxAmount: 230 }, // open a little longer than usual this cycle
    ],
  },
  {
    name: 'Mang Boy',
    phone: '0919 456 7788',
    scripted: true,
    events: [
      { chargeDaysAgo: 66, approxAmount: 300, paidAfterDays: 29 },
      { chargeDaysAgo: 51, approxAmount: 280, paidAfterDays: 33 },
      { chargeDaysAgo: 40, approxAmount: 260, paidAfterDays: 34 },
      { chargeDaysAgo: 25, approxAmount: 400 }, // unpaid
      { chargeDaysAgo: 10, approxAmount: 300 }, // unpaid
      { chargeDaysAgo: 2, approxAmount: 150 }, // unpaid
    ],
  },
  {
    name: 'Mang Ador',
    phone: '0920 567 8899',
    scripted: true,
    events: [
      { chargeDaysAgo: 130, approxAmount: 260, paidAfterDays: 20 },
      { chargeDaysAgo: 112, approxAmount: 340 }, // unpaid, ages into write-off territory
      { chargeDaysAgo: 96, approxAmount: 280 }, // unpaid
    ],
  },
  // Boring middle — plausible, unremarkable behavior. Generated procedurally
  // (see generate.ts) rather than scripted so it stays noisy and unforced.
  { name: 'Aling Nena', phone: '0917 111 2201', scripted: false, events: [] },
  { name: 'Kuya Ramon', phone: '0917 111 2202', scripted: false, events: [] },
  { name: 'Tita Baby', phone: '0917 111 2203', scripted: false, events: [] },
  { name: 'Mang Simeon', phone: '0917 111 2204', scripted: false, events: [] },
  { name: 'Aling Puring', phone: '0917 111 2205', scripted: false, events: [] },
  { name: 'Kuya Dodong', phone: '0917 111 2206', scripted: false, events: [] },
  { name: 'Tita Marites', phone: '0917 111 2207', scripted: false, events: [] },
  { name: 'Mang Teban', phone: '0917 111 2208', scripted: false, events: [] },
  { name: 'Aling Charing', phone: '0917 111 2209', scripted: false, events: [] },
  { name: 'Kuya Bong', phone: '0917 111 2210', scripted: false, events: [] },
];