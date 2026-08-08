import type { InventoryStatus, Product } from '@/types/domain';
import type { ProductVelocity } from './velocity';

/** Days of coverage a reorder should aim to buy, given current sales pace. */
const TARGET_COVERAGE_DAYS = 14;
/** A slow mover only counts as "slow-moving" (vs. just quiet) past this many idle days. */
const SLOW_MOVING_IDLE_DAYS = 45;

export interface ReorderRecommendation {
  product: Product;
  velocity: ProductVelocity;
  estimatedDaysUntilStockout: number | null;
  suggestedOrderQuantity: number;
  reason: string;
}

export function getInventoryStatus(product: Product, velocity: ProductVelocity): InventoryStatus {
  if (product.currentStock <= 0) return 'out-of-stock';
  if (product.currentStock <= product.reorderPoint) return 'reorder';
  if (
    (velocity.moverClass === 'slow' || velocity.moverClass === 'no-sales') &&
    (velocity.daysSinceLastSale ?? Infinity) >= SLOW_MOVING_IDLE_DAYS
  ) {
    return 'slow-moving';
  }
  if (product.currentStock <= product.reorderPoint * 1.4) return 'low-stock';
  return 'healthy';
}

/** current stock / average daily sales. Null (never stocks out) when velocity is 0. */
export function estimateDaysUntilStockout(
  product: Product,
  velocity: ProductVelocity,
): number | null {
  if (velocity.avgDailyVelocity <= 0) return null;
  return Math.max(0, Math.round(product.currentStock / velocity.avgDailyVelocity));
}

/**
 * Suggested order quantity: enough to cover TARGET_COVERAGE_DAYS of sales at
 * the current velocity, topped up above the reorder point, minus what's
 * already on the shelf. Falls back to restoring the reorder point for
 * products with no recent velocity to measure.
 */
export function suggestedOrderQuantity(product: Product, velocity: ProductVelocity): number {
  if (velocity.avgDailyVelocity <= 0) {
    return Math.max(0, product.reorderPoint - product.currentStock);
  }
  const targetStock = Math.max(
    product.reorderPoint,
    Math.ceil(velocity.avgDailyVelocity * TARGET_COVERAGE_DAYS),
  );
  return Math.max(0, targetStock - product.currentStock);
}

export function buildReorderRecommendation(
  product: Product,
  velocity: ProductVelocity,
): ReorderRecommendation {
  const days = estimateDaysUntilStockout(product, velocity);
  const qty = suggestedOrderQuantity(product, velocity);

  let reason: string;
  if (velocity.moverClass === 'fast') {
    reason =
      'This product has consistently moved quickly over the recorded sales period, so stock depletes faster than the reorder point accounts for.';
  } else if (velocity.avgDailyVelocity > 0) {
    reason = 'Current stock has fallen to or below the reorder point at the recent sales pace.';
  } else {
    reason = 'Stock is at or below the reorder point. Sales pace is currently too thin to project a stockout date.';
  }

  return {
    product,
    velocity,
    estimatedDaysUntilStockout: days,
    suggestedOrderQuantity: qty,
    reason,
  };
}

export function getReorderRecommendations(
  products: Product[],
  velocities: Map<string, ProductVelocity>,
): ReorderRecommendation[] {
  return products
    .filter((p) => p.currentStock <= p.reorderPoint)
    .map((p) => buildReorderRecommendation(p, velocities.get(p.id)!))
    .sort((a, b) => (a.estimatedDaysUntilStockout ?? 999) - (b.estimatedDaysUntilStockout ?? 999));
}