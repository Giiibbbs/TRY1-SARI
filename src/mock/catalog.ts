import type { Unit } from '@/types/domain';

/**
 * Seed definitions for the product catalog. `tier` drives how the sales
 * generator treats each product — it is NOT read by any UI or business-logic
 * code. Every velocity/status label shown in the app is computed from the
 * generated sales history and current stock, not from this field.
 */
export type ProductTier = 'fast' | 'slow' | 'normal';

export interface ProductSeed {
  name: string;
  category: string;
  sku: string;
  unit: Unit;
  costPrice: number;
  sellingPrice: number;
  reorderPoint: number;
  tier: ProductTier;
  isQuickTap?: boolean;
  /** If true, this product's stock is deliberately left under its reorder point in the seed data. */
  forceReorderDemo?: boolean;
}

export const PRODUCT_SEEDS: ProductSeed[] = [
  // --- Fast movers ---
  { name: 'Kopiko 3-in-1 Coffee', category: 'Beverages', sku: 'BEV-KOP-01', unit: 'sachet', costPrice: 5, sellingPrice: 8, reorderPoint: 10, tier: 'fast', isQuickTap: true, forceReorderDemo: true },
  { name: 'Lucky Me Pancit Canton', category: 'Instant Noodles', sku: 'NOO-LM-01', unit: 'pack', costPrice: 9, sellingPrice: 13, reorderPoint: 24, tier: 'fast', isQuickTap: true },
  { name: 'Coke 1.5L', category: 'Beverages', sku: 'BEV-CK-01', unit: 'bottle', costPrice: 45, sellingPrice: 62, reorderPoint: 12, tier: 'fast', isQuickTap: true },
  { name: 'Prepaid Load', category: 'Load', sku: 'LOAD-GEN-01', unit: 'pc', costPrice: 9, sellingPrice: 10, reorderPoint: 0, tier: 'fast', isQuickTap: true },
  { name: 'Palmolive Shampoo Sachet', category: 'Personal Care', sku: 'PC-PAL-01', unit: 'sachet', costPrice: 5, sellingPrice: 8, reorderPoint: 20, tier: 'fast', isQuickTap: true },

  // --- Slow movers (deliberately stagnant) ---
  { name: 'Mega Sardines in Tomato Sauce', category: 'Canned Goods', sku: 'CAN-MEG-01', unit: 'can', costPrice: 30, sellingPrice: 42, reorderPoint: 12, tier: 'slow' },
  { name: 'Head & Shoulders Shampoo 180ml', category: 'Personal Care', sku: 'PC-HS-01', unit: 'bottle', costPrice: 95, sellingPrice: 128, reorderPoint: 6, tier: 'slow' },
  { name: 'Eveready AA Batteries (2-pack)', category: 'Household', sku: 'HH-EVR-01', unit: 'pack', costPrice: 22, sellingPrice: 35, reorderPoint: 10, tier: 'slow' },

  // --- Reorder-demo (normal velocity, deliberately low stock right now) ---
  { name: 'Argentina Corned Beef 150g', category: 'Canned Goods', sku: 'CAN-ARG-01', unit: 'can', costPrice: 32, sellingPrice: 45, reorderPoint: 12, tier: 'normal', forceReorderDemo: true },
  { name: 'Alaska Evaporated Milk 370ml', category: 'Canned Goods', sku: 'CAN-ALK-01', unit: 'can', costPrice: 28, sellingPrice: 40, reorderPoint: 10, tier: 'normal', forceReorderDemo: true },

  // --- Boring middle (normal velocity, plenty of noise) ---
  { name: 'Lucky Me Beef Mami', category: 'Instant Noodles', sku: 'NOO-LM-02', unit: 'pack', costPrice: 9, sellingPrice: 13, reorderPoint: 18, tier: 'normal', isQuickTap: true },
  { name: 'Nissin Cup Noodles', category: 'Instant Noodles', sku: 'NOO-NIS-01', unit: 'pc', costPrice: 15, sellingPrice: 22, reorderPoint: 12, tier: 'normal' },
  { name: 'Sprite 1.5L', category: 'Beverages', sku: 'BEV-SPR-01', unit: 'bottle', costPrice: 45, sellingPrice: 62, reorderPoint: 10, tier: 'normal' },
  { name: 'Royal 1.5L', category: 'Beverages', sku: 'BEV-ROY-01', unit: 'bottle', costPrice: 45, sellingPrice: 62, reorderPoint: 8, tier: 'normal' },
  { name: 'Datu Puti Vinegar 350ml', category: 'Condiments', sku: 'CON-DP-01', unit: 'bottle', costPrice: 18, sellingPrice: 26, reorderPoint: 10, tier: 'normal' },
  { name: 'Datu Puti Soy Sauce 350ml', category: 'Condiments', sku: 'CON-DP-02', unit: 'bottle', costPrice: 18, sellingPrice: 26, reorderPoint: 10, tier: 'normal' },
  { name: '555 Sardines', category: 'Canned Goods', sku: 'CAN-555-01', unit: 'can', costPrice: 22, sellingPrice: 32, reorderPoint: 14, tier: 'normal' },
  { name: 'Century Tuna Flakes in Oil', category: 'Canned Goods', sku: 'CAN-CEN-01', unit: 'can', costPrice: 30, sellingPrice: 42, reorderPoint: 10, tier: 'normal' },
  { name: 'Safeguard Bar Soap', category: 'Personal Care', sku: 'PC-SG-01', unit: 'pc', costPrice: 20, sellingPrice: 30, reorderPoint: 12, tier: 'normal' },
  { name: 'Rejoice Shampoo Sachet', category: 'Personal Care', sku: 'PC-REJ-01', unit: 'sachet', costPrice: 5, sellingPrice: 8, reorderPoint: 20, tier: 'normal' },
  { name: 'Colgate Toothpaste 20g', category: 'Personal Care', sku: 'PC-COL-01', unit: 'pc', costPrice: 15, sellingPrice: 24, reorderPoint: 10, tier: 'normal' },
  { name: 'Piattos', category: 'Snacks', sku: 'SNK-PIA-01', unit: 'pack', costPrice: 12, sellingPrice: 18, reorderPoint: 14, tier: 'normal', isQuickTap: true },
  { name: 'Boy Bawang', category: 'Snacks', sku: 'SNK-BB-01', unit: 'pack', costPrice: 8, sellingPrice: 13, reorderPoint: 14, tier: 'normal' },
  { name: 'Skyflakes Crackers', category: 'Snacks', sku: 'SNK-SKY-01', unit: 'pack', costPrice: 7, sellingPrice: 12, reorderPoint: 16, tier: 'normal' },
  { name: 'Eden Cheese', category: 'Dairy', sku: 'DRY-EDN-01', unit: 'pc', costPrice: 22, sellingPrice: 32, reorderPoint: 10, tier: 'normal' },
  { name: 'Star Margarine', category: 'Dairy', sku: 'DRY-STR-01', unit: 'pc', costPrice: 18, sellingPrice: 26, reorderPoint: 10, tier: 'normal' },
  { name: 'Bear Brand Powdered Milk Sachet', category: 'Dairy', sku: 'DRY-BB-01', unit: 'sachet', costPrice: 8, sellingPrice: 13, reorderPoint: 20, tier: 'normal' },
  { name: 'Nescafe 3-in-1', category: 'Beverages', sku: 'BEV-NES-01', unit: 'sachet', costPrice: 6, sellingPrice: 9, reorderPoint: 20, tier: 'normal' },
  { name: 'Tide Detergent Powder Sachet', category: 'Household', sku: 'HH-TID-01', unit: 'sachet', costPrice: 6, sellingPrice: 10, reorderPoint: 18, tier: 'normal' },
  { name: 'Downy Fabric Conditioner Sachet', category: 'Household', sku: 'HH-DWN-01', unit: 'sachet', costPrice: 6, sellingPrice: 10, reorderPoint: 18, tier: 'normal' },
  { name: 'Candles', category: 'Household', sku: 'HH-CND-01', unit: 'pc', costPrice: 6, sellingPrice: 10, reorderPoint: 12, tier: 'normal' },
  { name: 'Cooking Oil 350ml', category: 'Household', sku: 'HH-OIL-01', unit: 'bottle', costPrice: 35, sellingPrice: 48, reorderPoint: 8, tier: 'normal' },
  { name: 'Sugar (per kilo)', category: 'Staples', sku: 'STP-SUG-01', unit: 'kg', costPrice: 58, sellingPrice: 70, reorderPoint: 10, tier: 'normal' },
  { name: 'Rice (per kilo)', category: 'Staples', sku: 'STP-RCE-01', unit: 'kg', costPrice: 42, sellingPrice: 52, reorderPoint: 15, tier: 'normal', isQuickTap: true },
];
