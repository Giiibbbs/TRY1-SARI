import type { AgingBucket, CreditLedgerEntry, CustomerRiskLevel } from '@/types/domain';
import { daysBetween } from './format';

export interface CustomerCreditSummary {
  customerId: string;
  outstandingBalance: number;
  avgPaymentDays: number | null;
  oldestUnpaidAgeDays: number | null;
  totalCharged: number;
  totalPaid: number;
  totalWrittenOff: number;
  lastPaymentAt: string | null;
  riskLevel: CustomerRiskLevel;
  agingBucket: AgingBucket;
  reasoning: string;
}

interface OpenCharge {
  date: string;
  remaining: number;
}

/**
 * Utang is paid off oldest-debt-first, same as how a tindera actually settles
 * a running tab. We replay the ledger in order, matching each payment against
 * the oldest still-open charges (FIFO), and use that matching to derive a
 * volume-weighted average days-to-pay.
 */
function replayLedger(entries: CreditLedgerEntry[]) {
  const sorted = [...entries].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const open: OpenCharge[] = [];
  let totalCharged = 0;
  let totalPaid = 0;
  let totalWrittenOff = 0;
  let lastPaymentAt: string | null = null;
  let weightedDaysSum = 0;
  let paidWeight = 0;

  for (const entry of sorted) {
    if (entry.type === 'charge') {
      totalCharged += entry.amount;
      open.push({ date: entry.createdAt, remaining: entry.amount });
    } else if (entry.type === 'payment') {
      totalPaid += entry.amount;
      lastPaymentAt = entry.createdAt;
      let remainingPayment = entry.amount;
      while (remainingPayment > 0.001 && open.length > 0) {
        const charge = open[0];
        const applied = Math.min(charge.remaining, remainingPayment);
        const days = daysBetween(charge.date, entry.createdAt);
        weightedDaysSum += days * applied;
        paidWeight += applied;
        charge.remaining -= applied;
        remainingPayment -= applied;
        if (charge.remaining <= 0.001) open.shift();
      }
    } else if (entry.type === 'writeoff') {
      totalWrittenOff += entry.amount;
      let remainingWriteoff = entry.amount;
      while (remainingWriteoff > 0.001 && open.length > 0) {
        const charge = open[0];
        const applied = Math.min(charge.remaining, remainingWriteoff);
        charge.remaining -= applied;
        remainingWriteoff -= applied;
        if (charge.remaining <= 0.001) open.shift();
      }
    }
  }

  const outstandingBalance = open.reduce((sum, c) => sum + c.remaining, 0);
  const avgPaymentDays = paidWeight > 0 ? weightedDaysSum / paidWeight : null;
  const oldestOpenCharge = open[0] ?? null;

  return {
    totalCharged,
    totalPaid,
    totalWrittenOff,
    outstandingBalance,
    avgPaymentDays,
    oldestOpenCharge,
    lastPaymentAt,
  };
}

function getAgingBucket(oldestUnpaidAgeDays: number | null): AgingBucket {
  if (oldestUnpaidAgeDays === null) return 'current';
  if (oldestUnpaidAgeDays <= 7) return 'current';
  if (oldestUnpaidAgeDays <= 30) return 'aging';
  if (oldestUnpaidAgeDays <= 60) return 'overdue';
  return 'critical';
}

export function computeCustomerCreditSummary(
  customerId: string,
  entries: CreditLedgerEntry[],
  now: Date,
): CustomerCreditSummary {
  const {
    totalCharged,
    totalPaid,
    totalWrittenOff,
    outstandingBalance,
    avgPaymentDays,
    oldestOpenCharge,
    lastPaymentAt,
  } = replayLedger(entries);

  const oldestUnpaidAgeDays = oldestOpenCharge ? daysBetween(oldestOpenCharge.date, now) : null;
  const agingBucket = getAgingBucket(oldestUnpaidAgeDays);

  let riskLevel: CustomerRiskLevel;
  let reasoning: string;

  if (outstandingBalance <= 0) {
    riskLevel = 'good';
    reasoning = 'No outstanding balance.';
  } else if ((oldestUnpaidAgeDays ?? 0) >= 90) {
    riskLevel = 'write-off-candidate';
    reasoning = `Oldest unpaid charge is ${oldestUnpaidAgeDays} days old with no recent payment activity.`;
  } else if (outstandingBalance >= 500 && ((avgPaymentDays ?? 0) >= 28 || (oldestUnpaidAgeDays ?? 0) >= 31)) {
    riskLevel = 'high-risk';
    reasoning = `${avgPaymentDays ? `Averages ${Math.round(avgPaymentDays)} days to pay and c` : 'C'}urrently carries ${outstandingBalance >= 500 ? 'a significant' : 'an'} outstanding balance.`;
  } else if ((oldestUnpaidAgeDays ?? 0) >= 31) {
    riskLevel = 'overdue';
    reasoning = `Oldest unpaid charge is ${oldestUnpaidAgeDays} days old.`;
  } else if ((avgPaymentDays ?? 0) >= 20 || (oldestUnpaidAgeDays ?? 0) >= 8) {
    riskLevel = 'watch';
    reasoning = avgPaymentDays
      ? `Usually pays, but averages ${Math.round(avgPaymentDays)} days to settle.`
      : 'Balance is starting to age.';
  } else {
    riskLevel = 'good';
    reasoning = avgPaymentDays
      ? `Consistently pays within ${Math.round(avgPaymentDays)} days.`
      : 'Recently opened credit, no issues yet.';
  }

  return {
    customerId,
    outstandingBalance,
    avgPaymentDays,
    oldestUnpaidAgeDays,
    totalCharged,
    totalPaid,
    totalWrittenOff,
    lastPaymentAt,
    riskLevel,
    agingBucket,
    reasoning,
  };
}