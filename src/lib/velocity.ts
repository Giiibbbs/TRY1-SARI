import type { MoverClass, Sale } from '@/types/domain';
import { daysBetween } from './format';

export interface ProductVelocity {
  productId: string;
  unitsSoldInWindow: number;
  activeDays: number;
  avgDailyVelocity: number;
  lastSoldAt: string | null;
  daysSinceLastSale: number | null;
  moverClass: MoverClass;
}

const DEFAULT_WINDOW_DAYS = 30;

/**
 * Average Daily Sales = units sold in the window / number of days the
 * product could plausibly have been sold in that window. New products (fewer
 * days of history than the window) use days-since-first-sale instead, so a
 * product that only existed for 5 days isn't penalized as if it sat idle for
 * the full 30.
 */
export function calculateProductVelocity(
  sales: Sale[],
  productId: string,
  now: Date,
  windowDays: number = DEFAULT_WINDOW_DAYS,
): ProductVelocity {
  const windowStart = new Date(now);
  windowStart.setDate(windowStart.getDate() - windowDays);

  let unitsSoldInWindow = 0;
  let lastSoldAt: string | null = null;
  let firstSoldInWindowAt: string | null = null;

  for (const sale of sales) {
    if (sale.status === 'voided') continue;
    const saleDate = new Date(sale.createdAt);
    for (const item of sale.items) {
      if (item.productId !== productId) continue;
      if (!lastSoldAt || saleDate > new Date(lastSoldAt)) lastSoldAt = sale.createdAt;
      if (saleDate >= windowStart) {
        unitsSoldInWindow += item.quantity;
        if (!firstSoldInWindowAt || saleDate < new Date(firstSoldInWindowAt)) {
          firstSoldInWindowAt = sale.createdAt;
        }
      }
    }
  }

  const activeDays = firstSoldInWindowAt
    ? Math.max(1, daysBetween(firstSoldInWindowAt, now))
    : windowDays;

  const avgDailyVelocity = unitsSoldInWindow > 0 ? unitsSoldInWindow / activeDays : 0;
  const daysSinceLastSale = lastSoldAt ? daysBetween(lastSoldAt, now) : null;

  let moverClass: MoverClass;
  if (lastSoldAt === null) {
    moverClass = 'no-sales';
  } else if (daysSinceLastSale !== null && daysSinceLastSale >= 30 && unitsSoldInWindow === 0) {
    moverClass = 'slow';
  } else if (avgDailyVelocity >= 1.5) {
    moverClass = 'fast';
  } else if (avgDailyVelocity >= 0.3) {
    moverClass = 'normal';
  } else {
    moverClass = 'slow';
  }

  return {
    productId,
    unitsSoldInWindow,
    activeDays,
    avgDailyVelocity,
    lastSoldAt,
    daysSinceLastSale,
    moverClass,
  };
}

export function calculateAllVelocities(
  sales: Sale[],
  productIds: string[],
  now: Date,
  windowDays: number = DEFAULT_WINDOW_DAYS,
): Map<string, ProductVelocity> {
  const map = new Map<string, ProductVelocity>();
  for (const id of productIds) {
    map.set(id, calculateProductVelocity(sales, id, now, windowDays));
  }
  return map;
}