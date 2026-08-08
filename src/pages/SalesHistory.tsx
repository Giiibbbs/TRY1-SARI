import { useMemo, useState } from 'react';
import { Ban } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useRole } from '@/context/RoleContext';
import { Card, CardBody } from '@/components/ui/Card';
import { Table, THead, TBody, Tr, Th, Td } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { PaymentTypeBadge, SaleStatusBadge } from '@/components/domain/StatusBadges';
import { VoidSaleModal } from '@/components/domain/VoidSaleModal';
import { formatCurrency, formatDateTime } from '@/lib/format';
import type { PaymentType, Sale } from '@/types/domain';

type DateFilter = 'today' | 'week' | 'month' | 'all';

const DATE_FILTERS: { value: DateFilter; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'all', label: 'All Time' },
];

const PAYMENT_FILTERS: { value: PaymentType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'lista', label: 'Lista' },
  { value: 'partial', label: 'Partial' },
];

function isWithin(sale: Sale, filter: DateFilter, now: Date): boolean {
  const saleDate = new Date(sale.createdAt);
  if (filter === 'all') return true;
  if (filter === 'today') return saleDate.toDateString() === now.toDateString();
  const days = filter === 'week' ? 7 : 30;
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);
  return saleDate >= cutoff;
}

export default function SalesHistory() {
  const { sales, customers, now } = useData();
  const { role } = useRole();
  const isOwner = role === 'owner';

  const [dateFilter, setDateFilter] = useState<DateFilter>('week');
  const [paymentFilter, setPaymentFilter] = useState<PaymentType | 'all'>('all');
  const [voiding, setVoiding] = useState<Sale | null>(null);

  const customerName = (id: string | null) => (id ? customers.find((c) => c.id === id)?.name ?? 'Unknown' : 'Walk-in');

  const rows = useMemo(() => {
    return sales
      .filter((s) => isWithin(s, dateFilter, now))
      .filter((s) => (paymentFilter === 'all' ? true : s.paymentType === paymentFilter))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [sales, dateFilter, paymentFilter, now]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Sales History</h2>
        <p className="text-sm text-paper-500">Every recorded transaction, with payment type and status.</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {DATE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setDateFilter(f.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                dateFilter === f.value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-paper-300 bg-white text-paper-600 hover:bg-paper-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PAYMENT_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setPaymentFilter(f.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                paymentFilter === f.value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-paper-300 bg-white text-paper-600 hover:bg-paper-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        {rows.length === 0 ? (
          <CardBody>
            <EmptyState title="No sales for this range" description="Try a different date range or payment filter." />
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Date</Th>
                <Th>Transaction #</Th>
                <Th>Customer</Th>
                <Th className="text-right">Total</Th>
                <Th>Payment</Th>
                <Th>Status</Th>
                {isOwner ? <Th></Th> : null}
              </Tr>
            </THead>
            <TBody>
              {rows.map((sale) => (
                <Tr key={sale.id} className={sale.status === 'voided' ? 'opacity-50' : ''}>
                  <Td className="text-paper-500">{formatDateTime(sale.createdAt)}</Td>
                  <Td className="font-medium text-paper-900">{sale.transactionNumber}</Td>
                  <Td className="text-paper-600">{customerName(sale.customerId)}</Td>
                  <Td className="text-right font-medium tabular-nums">{formatCurrency(sale.total)}</Td>
                  <Td>
                    <PaymentTypeBadge type={sale.paymentType} />
                  </Td>
                  <Td>
                    <SaleStatusBadge status={sale.status} />
                  </Td>
                  {isOwner ? (
                    <Td>
                      {sale.status === 'completed' ? (
                        <button
                          onClick={() => setVoiding(sale)}
                          className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                        >
                          <Ban size={13} /> Void
                        </button>
                      ) : null}
                    </Td>
                  ) : null}
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      {voiding ? <VoidSaleModal open onClose={() => setVoiding(null)} sale={voiding} /> : null}
    </div>
  );
}