import type { Sale } from '@/types/domain';
import type { CustomerCreditSummary } from './risk';

function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export interface TodayOverview {
  todaysSales: number;
  transactionCount: number;
  cashCollected: number;
  outstandingLista: number;
  estimatedProfit: number;
}

/**
 * "Cash collected" = money that actually landed in the drawer today: the
 * paid portion of every sale, regardless of how the rest of that sale is
 * financed. "Outstanding lista" = the unpaid portion created today.
 * Estimated profit is owner-confidential and is only meaningful when the
 * caller has access to cost prices — callers on the staff role should not
 * render this value even though it's cheap to compute here.
 */
export function computeTodayOverview(sales: Sale[], now: Date): TodayOverview {
  const todays = sales.filter((s) => s.status === 'completed' && isSameDay(new Date(s.createdAt), now));

  const todaysSales = todays.reduce((sum, s) => sum + s.total, 0);
  const cashCollected = todays.reduce((sum, s) => sum + s.amountPaid, 0);
  const outstandingLista = todays.reduce((sum, s) => sum + s.amountDue, 0);
  const estimatedProfit = todays.reduce((sum, s) => {
    const cost = s.items.reduce((c, i) => c + i.unitCost * i.quantity, 0);
    return sum + (s.total - cost);
  }, 0);

  return {
    todaysSales,
    transactionCount: todays.length,
    cashCollected,
    outstandingLista,
    estimatedProfit,
  };
}

export interface UtangOverview {
  totalOutstanding: number;
  dueOrOverdueCustomers: number;
  avgPaymentDays: number | null;
  highRiskAccounts: number;
}

export function computeUtangOverview(summaries: CustomerCreditSummary[]): UtangOverview {
  const withBalance = summaries.filter((s) => s.outstandingBalance > 0);
  const dueOrOverdue = withBalance.filter(
    (s) => s.agingBucket === 'overdue' || s.agingBucket === 'critical',
  );
  const highRisk = summaries.filter(
    (s) => s.riskLevel === 'high-risk' || s.riskLevel === 'write-off-candidate',
  );

  const withHistory = summaries.filter((s) => s.avgPaymentDays !== null);
  const avgPaymentDays =
    withHistory.length > 0
      ? withHistory.reduce((sum, s) => sum + (s.avgPaymentDays ?? 0), 0) / withHistory.length
      : null;

  return {
    totalOutstanding: withBalance.reduce((sum, s) => sum + s.outstandingBalance, 0),
    dueOrOverdueCustomers: dueOrOverdue.length,
    avgPaymentDays,
    highRiskAccounts: highRisk.length,
  };
}

export interface SalesTrendPoint {
  date: string;
  label: string;
  total: number;
}

export function buildSalesTrend(sales: Sale[], days: number, now: Date): SalesTrendPoint[] {
  const points: SalesTrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayTotal = sales
      .filter((s) => s.status === 'completed' && isSameDay(new Date(s.createdAt), d))
      .reduce((sum, s) => sum + s.total, 0);
    points.push({
      date: d.toISOString(),
      label: d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }),
      total: dayTotal,
    });
  }
  return points;
}