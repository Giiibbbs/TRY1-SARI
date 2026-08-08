import type {
  Customer,
  CreditLedgerEntry,
  Payment,
  Product,
  Sale,
  SaleItem,
} from '@/types/domain';
import { PRODUCT_SEEDS } from './catalog';
import { NAMED_CUSTOMERS, type CreditEventSeed } from './customerProfiles';
import { createRng, pick, randInt, chance, type Rng } from '@/lib/rng';
import { generateId, generateTransactionNumber } from '@/lib/ids';

const SEED = 20260101;
const WINDOW_DAYS = 70; // ~10 weeks of history
const SLOW_MOVER_CUTOFF_DAYS = 55; // slow movers get no sales more recent than this

export interface MockDataset {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  ledger: CreditLedgerEntry[];
  generatedAt: string;
}

function dayOffset(now: Date, daysAgo: number, hour: number, minute: number): Date {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function buildProducts(now: Date): Product[] {
  return PRODUCT_SEEDS.map((seed, index) => {
    let currentStock: number;
    if (seed.tier === 'slow') {
      // Plenty of stock nobody's buying — that's the point.
      currentStock = seed.reorderPoint * randInt(createRng(SEED + index), 2, 3) + 6;
    } else if (seed.forceReorderDemo) {
      currentStock = Math.max(0, seed.reorderPoint - randInt(createRng(SEED + index * 7), 0, 2));
    } else if (seed.unit === 'pc' && seed.category === 'Load') {
      currentStock = 999;
    } else {
      currentStock = seed.reorderPoint * randInt(createRng(SEED + index * 3), 2, 4);
    }

    const product: Product = {
      id: generateId('prod'),
      name: seed.name,
      category: seed.category,
      sku: seed.sku,
      unit: seed.unit,
      costPrice: seed.costPrice,
      sellingPrice: seed.sellingPrice,
      reorderPoint: seed.reorderPoint,
      currentStock,
      createdAt: dayOffset(now, WINDOW_DAYS + 20, 8, 0).toISOString(),
      isQuickTap: seed.isQuickTap,
    };
    return product;
  });
}

function makeSaleItem(product: Product, quantity: number): SaleItem {
  return {
    id: generateId('item'),
    productId: product.id,
    productName: product.name,
    quantity,
    unitPrice: product.sellingPrice,
    unitCost: product.costPrice,
    lineTotal: Math.round(product.sellingPrice * quantity * 100) / 100,
  };
}

function pickBasketForAmount(products: Product[], targetAmount: number, rng: Rng): SaleItem[] {
  const pool = products.filter((p) => p.sellingPrice > 0 && p.sellingPrice <= targetAmount * 1.2);
  if (pool.length === 0) return [makeSaleItem(products[0], 1)];

  const items: SaleItem[] = [];
  let remaining = targetAmount;
  let guard = 0;
  while (remaining > 15 && guard < 5) {
    const product = pick(rng, pool);
    const maxQty = Math.max(1, Math.round(remaining / product.sellingPrice));
    const qty = Math.min(maxQty, randInt(rng, 1, 4));
    items.push(makeSaleItem(product, qty));
    remaining -= product.sellingPrice * qty;
    guard += 1;
  }
  if (items.length === 0) {
    const product = pick(rng, pool);
    items.push(makeSaleItem(product, 1));
  }
  // Close whatever gap is left with a precise quantity of one more item,
  // so the basket lands close to the intended charge instead of drifting low.
  if (remaining > 15) {
    const product = pick(rng, pool);
    const qty = Math.max(1, Math.round(remaining / product.sellingPrice));
    items.push(makeSaleItem(product, qty));
  }
  return items;
}

function generateDailyWalkInBasket(fastAndNormal: Product[], rng: Rng): SaleItem[] {
  const itemCount = chance(rng, 0.6) ? 1 : chance(rng, 0.7) ? 2 : 3;
  const items: SaleItem[] = [];
  const used = new Set<string>();
  for (let i = 0; i < itemCount; i++) {
    const product = pick(rng, fastAndNormal);
    if (used.has(product.id)) continue;
    used.add(product.id);
    const qty = product.category === 'Staples' ? randInt(rng, 1, 2) : randInt(rng, 1, 3);
    items.push(makeSaleItem(product, qty));
  }
  return items.length > 0 ? items : [makeSaleItem(pick(rng, fastAndNormal), 1)];
}

function totalOf(items: SaleItem[]): number {
  return Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
}

let txnSequence = 1;

function finalizeSale(
  items: SaleItem[],
  customerId: string | null,
  paymentType: Sale['paymentType'],
  amountPaid: number,
  createdAt: Date,
): Sale {
  const total = totalOf(items);
  return {
    id: generateId('sale'),
    transactionNumber: generateTransactionNumber(txnSequence++, createdAt),
    customerId,
    items,
    subtotal: total,
    total,
    paymentType,
    amountPaid,
    amountDue: Math.round((total - amountPaid) * 100) / 100,
    status: 'completed',
    cashierRole: chance(createRng(total + createdAt.getTime()), 0.5) ? 'owner' : 'staff',
    createdAt: createdAt.toISOString(),
  };
}

function generateWalkInSales(products: Product[], now: Date, rng: Rng): Sale[] {
  const sales: Sale[] = [];
  const fastAndNormal = products.filter((p) => {
    const seed = PRODUCT_SEEDS.find((s) => s.sku === p.sku);
    return seed && seed.tier !== 'slow';
  });
  const slowProducts = products.filter((p) => {
    const seed = PRODUCT_SEEDS.find((s) => s.sku === p.sku);
    return seed && seed.tier === 'slow';
  });

  for (let daysAgo = WINDOW_DAYS; daysAgo >= 0; daysAgo--) {
    const isToday = daysAgo === 0;
    const dow = dayOffset(now, daysAgo, 12, 0).getDay();
    const weekendBoost = dow === 0 || dow === 6 ? 1.25 : 1;
    const baseCount = isToday ? randInt(rng, 4, 9) : Math.round(randInt(rng, 18, 32) * weekendBoost);

    for (let t = 0; t < baseCount; t++) {
      const hour = randInt(rng, 6, 20);
      const minute = randInt(rng, 0, 59);
      const createdAt = dayOffset(now, daysAgo, hour, minute);
      const items = generateDailyWalkInBasket(fastAndNormal, rng);
      const total = totalOf(items);
      sales.push(finalizeSale(items, null, 'paid', total, createdAt));
    }
  }

  // Slow movers: guarantee one or two sales well before the cutoff, then
  // silence — so "last sold" reliably lands in slow-moving territory
  // instead of depending on chance rolls that could leave it at "never".
  for (const p of slowProducts) {
    const saleCount = randInt(rng, 1, 2);
    for (let i = 0; i < saleCount; i++) {
      const daysAgo = randInt(rng, SLOW_MOVER_CUTOFF_DAYS + 3, WINDOW_DAYS - 2);
      const createdAt = dayOffset(now, daysAgo, randInt(rng, 9, 18), randInt(rng, 0, 59));
      const items = [makeSaleItem(p, randInt(rng, 1, 2))];
      sales.push(finalizeSale(items, null, 'paid', totalOf(items), createdAt));
    }
  }

  return sales;
}

interface CreditGenResult {
  sales: Sale[];
  payments: Payment[];
  ledger: CreditLedgerEntry[];
}

function generateEventsForCustomer(
  customer: Customer,
  events: CreditEventSeed[],
  products: Product[],
  now: Date,
  rng: Rng,
  allowPartial: boolean,
): CreditGenResult {
  const sales: Sale[] = [];
  const payments: Payment[] = [];
  const ledger: CreditLedgerEntry[] = [];
  let runningBalance = 0;

  const everyday = products.filter((p) => {
    const seed = PRODUCT_SEEDS.find((s) => s.sku === p.sku);
    return seed && seed.tier !== 'slow' && p.category !== 'Load';
  });

  for (const event of events) {
    const chargeDate = dayOffset(now, event.chargeDaysAgo, randInt(rng, 10, 19), randInt(rng, 0, 59));
    const items = pickBasketForAmount(everyday, event.approxAmount, rng);
    const total = totalOf(items);
    const isPartial = allowPartial && chance(rng, 0.15);
    const amountPaidNow = isPartial ? Math.round(total * 0.4 * 100) / 100 : 0;

    const sale = finalizeSale(
      items,
      customer.id,
      isPartial ? 'partial' : 'lista',
      amountPaidNow,
      chargeDate,
    );
    sales.push(sale);

    const chargeAmount = total - amountPaidNow;
    runningBalance += chargeAmount;
    ledger.push({
      id: generateId('ldg'),
      customerId: customer.id,
      saleId: sale.id,
      paymentId: null,
      type: 'charge',
      amount: chargeAmount,
      balanceAfter: runningBalance,
      createdAt: chargeDate.toISOString(),
      note: `Sale ${sale.transactionNumber}`,
    });

    if (event.paidAfterDays !== undefined) {
      const paymentDate = dayOffset(
        now,
        Math.max(0, event.chargeDaysAgo - event.paidAfterDays),
        randInt(rng, 9, 20),
        randInt(rng, 0, 59),
      );
      runningBalance -= chargeAmount;
      const payment: Payment = {
        id: generateId('pay'),
        customerId: customer.id,
        saleId: sale.id,
        amount: chargeAmount,
        createdAt: paymentDate.toISOString(),
        recordedByRole: chance(rng, 0.5) ? 'owner' : 'staff',
      };
      payments.push(payment);
      ledger.push({
        id: generateId('ldg'),
        customerId: customer.id,
        saleId: sale.id,
        paymentId: payment.id,
        type: 'payment',
        amount: chargeAmount,
        balanceAfter: runningBalance,
        createdAt: paymentDate.toISOString(),
        note: `Payment for ${sale.transactionNumber}`,
      });
    }
  }

  return { sales, payments, ledger };
}

function proceduralEventsFor(rng: Rng): CreditEventSeed[] {
  const visits = randInt(rng, 2, 5);
  const events: CreditEventSeed[] = [];
  let cursor = randInt(rng, 8, 20);
  for (let i = 0; i < visits && cursor < WINDOW_DAYS; i++) {
    const amount = randInt(rng, 80, 320);
    const willPay = chance(rng, 0.78);
    events.push({
      chargeDaysAgo: cursor,
      approxAmount: amount,
      paidAfterDays: willPay ? randInt(rng, 4, 40) : undefined,
    });
    cursor += randInt(rng, 10, 24);
  }
  return events;
}

export function generateMockDataset(now: Date = new Date()): MockDataset {
  const rng = createRng(SEED);
  const products = buildProducts(now);

  const customers: Customer[] = NAMED_CUSTOMERS.map((profile) => ({
    id: generateId('cust'),
    name: profile.name,
    phone: profile.phone,
    createdAt: dayOffset(now, WINDOW_DAYS + randInt(rng, 30, 200), 9, 0).toISOString(),
  }));

  const walkInSales = generateWalkInSales(products, now, rng);

  let allSales: Sale[] = [...walkInSales];
  let allPayments: Payment[] = [];
  let allLedger: CreditLedgerEntry[] = [];

  NAMED_CUSTOMERS.forEach((profile, i) => {
    const customer = customers[i];
    const events = profile.scripted ? profile.events : proceduralEventsFor(rng);
    const result = generateEventsForCustomer(customer, events, products, now, rng, !profile.scripted);
    allSales = allSales.concat(result.sales);
    allPayments = allPayments.concat(result.payments);
    allLedger = allLedger.concat(result.ledger);
  });

  allSales.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return {
    products,
    customers,
    sales: allSales,
    payments: allPayments,
    ledger: allLedger,
    generatedAt: now.toISOString(),
  };
}
