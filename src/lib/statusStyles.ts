import type { AgingBucket, CustomerRiskLevel, InventoryStatus, MoverClass, PaymentType, SaleStatus } from '@/types/domain';

export type Tone = 'good' | 'watch' | 'overdue' | 'risk' | 'neutral' | 'brand';

export const INVENTORY_STATUS_META: Record<InventoryStatus, { label: string; tone: Tone }> = {
  healthy: { label: 'Healthy', tone: 'good' },
  'low-stock': { label: 'Low Stock', tone: 'watch' },
  reorder: { label: 'Reorder', tone: 'overdue' },
  'slow-moving': { label: 'Slow Moving', tone: 'neutral' },
  'out-of-stock': { label: 'Out of Stock', tone: 'risk' },
};

export const RISK_META: Record<CustomerRiskLevel, { label: string; tone: Tone }> = {
  good: { label: 'Good', tone: 'good' },
  watch: { label: 'Watch', tone: 'watch' },
  overdue: { label: 'Overdue', tone: 'overdue' },
  'high-risk': { label: 'High Risk', tone: 'risk' },
  'write-off-candidate': { label: 'Write-Off Candidate', tone: 'risk' },
};

export const AGING_META: Record<AgingBucket, { label: string; tone: Tone; range: string }> = {
  current: { label: 'Current', tone: 'good', range: '0-7 days' },
  aging: { label: 'Aging', tone: 'watch', range: '8-30 days' },
  overdue: { label: 'Overdue', tone: 'overdue', range: '31-60 days' },
  critical: { label: 'Critical', tone: 'risk', range: '60+ days' },
};

export const PAYMENT_TYPE_META: Record<PaymentType, { label: string; tone: Tone }> = {
  paid: { label: 'Paid', tone: 'good' },
  lista: { label: 'Lista', tone: 'watch' },
  partial: { label: 'Partial', tone: 'brand' },
};

export const SALE_STATUS_META: Record<SaleStatus, { label: string; tone: Tone }> = {
  completed: { label: 'Completed', tone: 'good' },
  voided: { label: 'Voided', tone: 'risk' },
};

export const MOVER_META: Record<MoverClass, { label: string; tone: Tone }> = {
  fast: { label: 'Fast Moving', tone: 'good' },
  normal: { label: 'Normal', tone: 'neutral' },
  slow: { label: 'Slow Moving', tone: 'watch' },
  new: { label: 'New', tone: 'brand' },
  'no-sales': { label: 'No Sales Yet', tone: 'neutral' },
};

export const TONE_CLASSES: Record<Tone, string> = {
  good: 'bg-leaf-50 text-leaf-700 ring-1 ring-inset ring-leaf-200',
  watch: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
  overdue: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200',
  risk: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
  neutral: 'bg-paper-200/70 text-paper-700 ring-1 ring-inset ring-paper-300',
  brand: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200',
};