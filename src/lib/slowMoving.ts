import type { Product } from '@/types/domain';
import type { ProductVelocity } from './velocity';
import { getInventoryStatus } from './reorder';

export interface SlowMovingItem {
  product: Product;
  velocity: ProductVelocity;
  daysSinceLastSale: number | null;
  capitalTiedUp: number;
  recommendation: string;
}

export function getSlowMovingInventory(
  products: Product[],
  velocities: Map<string, ProductVelocity>,
): SlowMovingItem[] {
  return products
    .filter((p) => getInventoryStatus(p, velocities.get(p.id)!) === 'slow-moving')
    .map((p) => {
      const velocity = velocities.get(p.id)!;
      const capitalTiedUp = p.currentStock * p.costPrice;
      return {
        product: p,
        velocity,
        daysSinceLastSale: velocity.daysSinceLastSale,
        capitalTiedUp,
        recommendation:
          capitalTiedUp >= 500
            ? 'Avoid reordering until existing stock moves. Consider a bundle or discount to free up the capital tied up here.'
            : 'Avoid reordering until existing stock moves.',
      };
    })
    .sort((a, b) => b.capitalTiedUp - a.capitalTiedUp);
}

export function calculateInventoryValue(products: Product[]): number {
  return products.reduce((sum, p) => sum + p.currentStock * p.costPrice, 0);
}

export function calculateCapitalTiedUpInSlowMoving(items: SlowMovingItem[]): number {
  return items.reduce((sum, i) => sum + i.capitalTiedUp, 0);
}