import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Pencil, Wallet } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useRole } from '@/context/RoleContext';
import { computeCustomerCreditSummary } from '@/lib/risk';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RiskBadge, PaymentTypeBadge } from '@/components/domain/StatusBadges';
import { RecordPaymentModal } from '@/components/domain/RecordPaymentModal';
import { EditCustomerModal } from '@/components/domain/EditCustomerModal';
import { WriteOffModal } from '@/components/domain/WriteOffModal';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useRole();
  const { customers, sales, ledger, now } = useData();
  const [showPayment, setShowPayment] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showWriteOff, setShowWriteOff] = useState(false);

  const customer = customers.find((c) => c.id === id);

  const customerLedger = useMemo(() => ledger.filter((e) => e.customerId === id), [ledger, id]);
  const summary = useMemo(() => computeCustomerCreditSummary(id ?? '', customerLedger, now), [id, customerLedger, now]);
  const customerSales = useMemo(
    () => sales.filter((s) => s.customerId === id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [sales, id],
  );
  const timeline = useMemo(
    () => [...customerLedger].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [customerLedger],
  );

  if (!customer) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-paper-500 hover:text-paper-800">
          <ArrowLeft size={15} /> Back
        </button>
        <Card>
          <CardBody>
            <p className="text-sm text-paper-600">Customer not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  const isOwner = role === 'owner';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/customers" className="mb-1 flex items-center gap-1 text-sm text-paper-500 hover:text-paper-800">
            <ArrowLeft size={15} /> Customers
          </Link>
          <h2 className="text-xl font-semibold text-paper-900">{customer.name}</h2>
          {customer.phone ? <p className="text-sm text-paper-500">{customer.phone}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setShowPayment(true)} disabled={summary.outstandingBalance <= 0}>
            <Wallet size={15} /> Accept Payment
          </Button>
          {isOwner ? (
            <>
              <Button variant="secondary" onClick={() => setShowEdit(true)}>
                <Pencil size={15} /> Edit Customer
              </Button>
              <Button variant="danger" onClick={() => setShowWriteOff(true)} disabled={summary.outstandingBalance <= 0}>
                <Ban size={15} /> Write Off Debt
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Current Balance" value={formatCurrency(summary.outstandingBalance)} tone={summary.outstandingBalance > 0 ? 'risk' : 'good'} />
        <Metric label="Total Credit Extended" value={formatCurrency(summary.totalCharged)} />
        <Metric label="Total Payments" value={formatCurrency(summary.totalPaid)} />
        <Metric label="Avg. Payment Time" value={summary.avgPaymentDays ? `${Math.round(summary.avgPaymentDays)} days` : '—'} />
      </div>

      <Card>
        <CardHeader
          title="Risk Status"
          action={<RiskBadge level={summary.riskLevel} />}
        />
        <CardBody className="space-y-1 text-sm text-paper-600">
          <p>{summary.reasoning}</p>
          <p className="text-xs text-paper-400">
            Last payment: {summary.lastPaymentAt ? formatDate(summary.lastPaymentAt) : 'No payments recorded yet'}
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Payment Timeline" subtitle="Sale → outstanding → payment → remaining balance" />
        <CardBody>
          {timeline.length === 0 ? (
            <p className="text-sm text-paper-500">No credit activity yet.</p>
          ) : (
            <ol className="relative space-y-4 border-l border-paper-200 pl-5">
              {timeline.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    className={`absolute -left-[1.45rem] top-1 h-3 w-3 rounded-full ring-4 ring-white ${
                      entry.type === 'charge' ? 'bg-orange-400' : entry.type === 'payment' ? 'bg-leaf-500' : 'bg-red-500'
                    }`}
                  />
                  <p className="text-sm font-medium text-paper-900">
                    {entry.type === 'charge' ? 'Charged' : entry.type === 'payment' ? 'Payment received' : 'Written off'}{' '}
                    <span className="tabular-nums">{formatCurrency(entry.amount)}</span>
                  </p>
                  <p className="text-xs text-paper-500">
                    {formatDateTime(entry.createdAt)} · Balance after: {formatCurrency(entry.balanceAfter)}
                  </p>
                  {entry.note ? <p className="text-xs text-paper-400">{entry.note}</p> : null}
                </li>
              ))}
            </ol>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Transaction History" subtitle={`${customerSales.length} purchase${customerSales.length === 1 ? '' : 's'}`} />
        <CardBody className="p-0">
          {customerSales.length === 0 ? (
            <div className="p-5">
              <p className="text-sm text-paper-500">No purchases recorded yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-paper-100">
              {customerSales.map((sale) => (
                <li key={sale.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-paper-900">{sale.transactionNumber}</p>
                    <p className="text-xs text-paper-500">{formatDateTime(sale.createdAt)}</p>
                    <p className="text-xs text-paper-400">{sale.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <PaymentTypeBadge type={sale.paymentType} />
                    <span className="text-sm font-semibold tabular-nums text-paper-900">{formatCurrency(sale.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <RecordPaymentModal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        customer={customer}
        outstandingBalance={summary.outstandingBalance}
      />
      {isOwner ? (
        <>
          <EditCustomerModal open={showEdit} onClose={() => setShowEdit(false)} customer={customer} />
          <WriteOffModal
            open={showWriteOff}
            onClose={() => setShowWriteOff(false)}
            customer={customer}
            outstandingBalance={summary.outstandingBalance}
          />
        </>
      ) : null}
    </div>
  );
}

function Metric({ label, value, tone = 'default' }: { label: string; value: string; tone?: 'default' | 'risk' | 'good' }) {
  const toneClass = tone === 'risk' ? 'text-red-600' : tone === 'good' ? 'text-leaf-700' : 'text-paper-900';
  return (
    <div className="rounded-xl border border-paper-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-paper-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold tabular-nums ${toneClass}`}>{value}</p>
    </div>
  );
}