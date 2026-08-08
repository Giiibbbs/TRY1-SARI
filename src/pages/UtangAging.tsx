import { useMemo } from 'react';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody } from '@/components/ui/Card';
import { Table, THead, TBody, Tr, Th, Td } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { AgingBadge, RiskBadge } from '@/components/domain/StatusBadges';
import { formatCurrency } from '@/lib/format';
import { AGING_META } from '@/lib/statusStyles';
import type { AgingBucket } from '@/types/domain';

const BUCKETS: AgingBucket[] = ['current', 'aging', 'overdue', 'critical'];

export default function UtangAging() {
  const { customerSummaries } = useStoreAnalytics();

  const withBalance = useMemo(
    () => customerSummaries.filter((c) => c.summary.outstandingBalance > 0).sort((a, b) => (b.summary.oldestUnpaidAgeDays ?? 0) - (a.summary.oldestUnpaidAgeDays ?? 0)),
    [customerSummaries],
  );

  const bucketTotals = useMemo(() => {
    const totals: Record<AgingBucket, { count: number; amount: number }> = {
      current: { count: 0, amount: 0 },
      aging: { count: 0, amount: 0 },
      overdue: { count: 0, amount: 0 },
      critical: { count: 0, amount: 0 },
    };
    for (const { summary } of withBalance) {
      totals[summary.agingBucket].count += 1;
      totals[summary.agingBucket].amount += summary.outstandingBalance;
    }
    return totals;
  }, [withBalance]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Utang Aging Report</h2>
        <p className="text-sm text-paper-500">How long outstanding balances have been sitting unpaid.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {BUCKETS.map((bucket) => (
          <div key={bucket} className="rounded-xl border border-paper-200 bg-white p-4">
            <div className="mb-1 flex items-center justify-between">
              <AgingBadge bucket={bucket} />
              <span className="text-xs text-paper-400">{AGING_META[bucket].range}</span>
            </div>
            <p className="text-lg font-semibold tabular-nums text-paper-900">{formatCurrency(bucketTotals[bucket].amount)}</p>
            <p className="text-xs text-paper-500">{bucketTotals[bucket].count} customer{bucketTotals[bucket].count === 1 ? '' : 's'}</p>
          </div>
        ))}
      </div>

      <Card>
        {withBalance.length === 0 ? (
          <CardBody>
            <EmptyState title="No outstanding balances" description="Every customer is settled up." />
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Customer</Th>
                <Th className="text-right">Balance</Th>
                <Th className="text-right">Age</Th>
                <Th>Aging</Th>
                <Th>Risk</Th>
              </Tr>
            </THead>
            <TBody>
              {withBalance.map(({ customer, summary }) => (
                <Tr key={customer.id}>
                  <Td className="font-medium text-paper-900">{customer.name}</Td>
                  <Td className="text-right font-medium tabular-nums">{formatCurrency(summary.outstandingBalance)}</Td>
                  <Td className="text-right tabular-nums text-paper-600">
                    {summary.oldestUnpaidAgeDays !== null ? `${summary.oldestUnpaidAgeDays} days` : '—'}
                  </Td>
                  <Td>
                    <AgingBadge bucket={summary.agingBucket} />
                  </Td>
                  <Td>
                    <RiskBadge level={summary.riskLevel} />
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}