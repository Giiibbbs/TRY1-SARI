import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Wallet } from 'lucide-react';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table, THead, TBody, Tr, Th, Td } from '@/components/ui/Table';
import { RiskBadge } from '@/components/domain/StatusBadges';
import { AddCustomerModal } from '@/components/domain/AddCustomerModal';
import { RecordPaymentModal } from '@/components/domain/RecordPaymentModal';
import { formatCurrency, formatDate } from '@/lib/format';
import type { CustomerRiskLevel } from '@/types/domain';

const RISK_FILTERS: { value: CustomerRiskLevel | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'good', label: 'Good' },
  { value: 'watch', label: 'Watch' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'high-risk', label: 'High Risk' },
  { value: 'write-off-candidate', label: 'Write-Off' },
];

export default function Customers() {
  const { customerSummaries } = useStoreAnalytics();
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<CustomerRiskLevel | 'all'>('all');
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [paymentFor, setPaymentFor] = useState<(typeof customerSummaries)[number] | null>(null);

  const filtered = useMemo(() => {
    return customerSummaries
      .filter((c) => (riskFilter === 'all' ? true : c.summary.riskLevel === riskFilter))
      .filter((c) => c.customer.name.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => b.summary.outstandingBalance - a.summary.outstandingBalance);
  }, [customerSummaries, riskFilter, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-paper-900">Customers</h2>
          <p className="text-sm text-paper-500">Everyone with a lista account at your store.</p>
        </div>
        <Button onClick={() => setShowAddCustomer(true)}>
          <UserPlus size={16} /> Add Customer
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers…"
            className="h-10 w-full rounded-lg border border-paper-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {RISK_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setRiskFilter(f.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                riskFilter === f.value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-paper-300 bg-white text-paper-600 hover:bg-paper-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        {filtered.length === 0 ? (
          <CardBody>
            <EmptyState title="No customers found" description="Try a different search or filter." />
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Customer</Th>
                <Th className="text-right">Outstanding</Th>
                <Th className="text-right">Avg. Days to Pay</Th>
                <Th>Last Payment</Th>
                <Th>Status</Th>
                <Th></Th>
              </Tr>
            </THead>
            <TBody>
              {filtered.map(({ customer, summary }) => (
                <Tr key={customer.id}>
                  <Td>
                    <Link to={`/customers/${customer.id}`} className="font-medium text-paper-900 hover:text-brand-600">
                      {customer.name}
                    </Link>
                    {customer.phone ? <p className="text-xs text-paper-400">{customer.phone}</p> : null}
                  </Td>
                  <Td className="text-right font-medium tabular-nums">{formatCurrency(summary.outstandingBalance)}</Td>
                  <Td className="text-right tabular-nums text-paper-600">
                    {summary.avgPaymentDays ? `${Math.round(summary.avgPaymentDays)} days` : '—'}
                  </Td>
                  <Td className="text-paper-600">{summary.lastPaymentAt ? formatDate(summary.lastPaymentAt) : 'No payments yet'}</Td>
                  <Td>
                    <RiskBadge level={summary.riskLevel} />
                  </Td>
                  <Td>
                    <button
                      onClick={() => setPaymentFor({ customer, summary })}
                      disabled={summary.outstandingBalance <= 0}
                      className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline disabled:cursor-not-allowed disabled:text-paper-300 disabled:no-underline"
                    >
                      <Wallet size={13} /> Accept Payment
                    </button>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <AddCustomerModal open={showAddCustomer} onClose={() => setShowAddCustomer(false)} onCreated={() => {}} />

      {paymentFor ? (
        <RecordPaymentModal
          open
          onClose={() => setPaymentFor(null)}
          customer={paymentFor.customer}
          outstandingBalance={paymentFor.summary.outstandingBalance}
        />
      ) : null}
    </div>
  );
}