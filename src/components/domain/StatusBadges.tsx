import { Badge } from '@/components/ui/Badge';
import type { AgingBucket, CustomerRiskLevel, InventoryStatus, MoverClass, PaymentType, SaleStatus } from '@/types/domain';
import {
  AGING_META,
  INVENTORY_STATUS_META,
  MOVER_META,
  PAYMENT_TYPE_META,
  RISK_META,
  SALE_STATUS_META,
} from '@/lib/statusStyles';

export function InventoryStatusBadge({ status }: { status: InventoryStatus }) {
  const meta = INVENTORY_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function RiskBadge({ level }: { level: CustomerRiskLevel }) {
  const meta = RISK_META[level];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function AgingBadge({ bucket }: { bucket: AgingBucket }) {
  const meta = AGING_META[bucket];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function PaymentTypeBadge({ type }: { type: PaymentType }) {
  const meta = PAYMENT_TYPE_META[type];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function SaleStatusBadge({ status }: { status: SaleStatus }) {
  const meta = SALE_STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function MoverBadge({ moverClass }: { moverClass: MoverClass }) {
  const meta = MOVER_META[moverClass];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}