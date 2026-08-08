import type { Customer } from '@/types/domain';
import type { ReorderRecommendation } from './reorder';
import type { SlowMovingItem } from './slowMoving';
import type { CustomerCreditSummary } from './risk';
import { formatCurrency } from './format';

export type AlertKind = 'low-stock' | 'slow-moving' | 'utang-risk';

export interface SmartAlert {
  id: string;
  kind: AlertKind;
  title: string;
  message: string;
  linkTo: string;
}

const MAX_ALERTS = 6;

export function buildSmartAlerts(
  reorderRecs: ReorderRecommendation[],
  slowMoving: SlowMovingItem[],
  customerSummaries: Array<{ customer: Customer; summary: CustomerCreditSummary }>,
): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  for (const rec of reorderRecs.slice(0, 3)) {
    const stockout =
      rec.estimatedDaysUntilStockout !== null
        ? `Estimated stockout in ${rec.estimatedDaysUntilStockout} day${rec.estimatedDaysUntilStockout === 1 ? '' : 's'}.`
        : 'Stock is at or below the reorder point.';
    alerts.push({
      id: `low-stock-${rec.product.id}`,
      kind: 'low-stock',
      title: `${rec.product.name} is below reorder point`,
      message: `${stockout} Suggested order: ${rec.suggestedOrderQuantity} ${rec.product.unit}.`,
      linkTo: '/reorder',
    });
  }

  const riskyCustomers = customerSummaries
    .filter((c) => c.summary.riskLevel === 'high-risk' || c.summary.riskLevel === 'write-off-candidate')
    .sort((a, b) => b.summary.outstandingBalance - a.summary.outstandingBalance);

  for (const { customer, summary } of riskyCustomers.slice(0, 2)) {
    const avgDays = summary.avgPaymentDays ? `averages ${Math.round(summary.avgPaymentDays)} days to pay` : 'has an aging balance';
    alerts.push({
      id: `utang-risk-${customer.id}`,
      kind: 'utang-risk',
      title: `${customer.name} has ${formatCurrency(summary.outstandingBalance)} outstanding`,
      message: `${customer.name} ${avgDays}.`,
      linkTo: `/customers/${customer.id}`,
    });
  }

  for (const item of slowMoving.slice(0, 2)) {
    alerts.push({
      id: `slow-moving-${item.product.id}`,
      kind: 'slow-moving',
      title: `${item.product.name} has not moved in ${item.daysSinceLastSale ?? '60+'} days`,
      message: `${formatCurrency(item.capitalTiedUp)} is tied up in this inventory.`,
      linkTo: '/slow-moving',
    });
  }

  return alerts.slice(0, MAX_ALERTS);
}