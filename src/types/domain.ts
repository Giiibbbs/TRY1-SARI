/**
 * Domain model. Field names/shapes are chosen to map cleanly onto the eventual
 * backend tables: store, customers, products, inventory, sales, sale_items,
 * credit_ledger, payments. Nothing here is UI-specific — this is the contract
 * the mock data layer fills in today and a real API will fill in later.
 */

export type Role = 'admin' | 'owner' | 'staff';

export type StoreStatus = 'active' | 'inactive';

export interface Store {
  id: string;
  name: string;
  ownerName: string;
  contactNumber: string;
  address: string;
  status: StoreStatus;
  createdAt: string; // ISO date
  staffCount: number;
}

export type Unit = 'pc' | 'sachet' | 'pack' | 'bottle' | 'can' | 'kg' | 'g' | 'liter' | 'box';

export interface Product {
  id: string;
  name: string;
  category: string;
  sku: string;
  unit: Unit;
  costPrice: number; // owner-confidential
  sellingPrice: number;
  reorderPoint: number;
  currentStock: number;
  createdAt: string;
  isQuickTap?: boolean; // surfaced in the New Sale quick-tap grid
}

export type PaymentType = 'paid' | 'lista' | 'partial';

export type SaleStatus = 'completed' | 'voided';

export interface SaleItem {
  id: string;
  productId: string;
  productName: string; // snapshot at time of sale
  quantity: number;
  unitPrice: number; // selling price snapshot
  unitCost: number; // cost price snapshot, owner-confidential
  lineTotal: number;
}

export interface Sale {
  id: string;
  transactionNumber: string;
  customerId: string | null; // null = anonymous walk-in / cash sale
  items: SaleItem[];
  subtotal: number;
  total: number;
  paymentType: PaymentType;
  amountPaid: number;
  amountDue: number;
  status: SaleStatus;
  cashierRole: Role;
  createdAt: string; // ISO datetime
  voidedAt?: string;
  voidReason?: string;
}

export interface Payment {
  id: string;
  customerId: string;
  saleId: string | null; // the sale this payment is applied against, if any
  amount: number;
  createdAt: string;
  recordedByRole: Role;
  note?: string;
}

export type LedgerEntryType = 'charge' | 'payment' | 'writeoff';

export interface CreditLedgerEntry {
  id: string;
  customerId: string;
  saleId: string | null;
  paymentId: string | null;
  type: LedgerEntryType;
  amount: number; // positive number; sign is implied by type
  balanceAfter: number;
  createdAt: string;
  note?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export type CustomerRiskLevel = 'good' | 'watch' | 'overdue' | 'high-risk' | 'write-off-candidate';

export type AgingBucket = 'current' | 'aging' | 'overdue' | 'critical';

export type InventoryStatus = 'healthy' | 'low-stock' | 'reorder' | 'slow-moving' | 'out-of-stock';

export type MoverClass = 'fast' | 'normal' | 'slow' | 'new' | 'no-sales';