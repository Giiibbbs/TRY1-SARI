import { Link } from 'react-router-dom';
import { Boxes, ShoppingCart, Wallet } from 'lucide-react';
import { useRole } from '@/context/RoleContext';
import { useData } from '@/context/DataContext';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { StatTile } from '@/components/ui/StatTile';
import { Button } from '@/components/ui/Button';
import { SmartAlertsList } from '@/components/domain/SmartAlertsList';
import { SalesTrendChart } from '@/components/domain/SalesTrendChart';
import { formatCurrency, formatDateTime } from '@/lib/format';

export default function Dashboard() {
  const { role } = useRole();
  return role === 'staff' ? <StaffDashboard /> : <OwnerDashboard />;
}

function OwnerDashboard() {
  const { sales } = useData();
  const { velocities, todayOverview, utangOverview, reorderRecs, slowMovingItems, inventoryValue, capitalTiedUp, smartAlerts, salesTrend } =
    useStoreAnalytics();

  const fastMovers = [...velocities.values()].filter((v) => v.moverClass === 'fast').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-paper-900">Kumusta ang tindahan today?</h2>
        <p className="text-sm text-paper-500">Here's what's happening across sales, inventory, and utang.</p>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-paper-700">Today's Overview</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatTile label="Today's Sales" value={formatCurrency(todayOverview.todaysSales)} tone="brand" />
          <StatTile label="Transactions" value={todayOverview.transactionCount} />
          <StatTile label="Cash Collected" value={formatCurrency(todayOverview.cashCollected)} tone="good" />
          <StatTile label="Outstanding Lista" value={formatCurrency(todayOverview.outstandingLista)} tone="risk" />
          <StatTile label="Estimated Profit" value={formatCurrency(todayOverview.estimatedProfit)} tone="good" />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Smart Alerts" subtitle="The issues that matter most right now" />
          <CardBody className="py-2">
            <SmartAlertsList alerts={smartAlerts} />
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Inventory Health" action={<Boxes size={16} className="text-paper-400" />} />
            <CardBody className="space-y-2.5 text-sm">
              <Row label="Fast-moving products" value={fastMovers} />
              <Row label="Products to reorder" value={reorderRecs.length} highlight={reorderRecs.length > 0} />
              <Row label="Slow-moving products" value={slowMovingItems.length} />
              <Row label="Inventory value" value={formatCurrency(inventoryValue)} />
              <Row label="Capital tied in slow-moving" value={formatCurrency(capitalTiedUp)} highlight={capitalTiedUp > 0} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Utang Overview" action={<Wallet size={16} className="text-paper-400" />} />
            <CardBody className="space-y-2.5 text-sm">
              <Row label="Total outstanding" value={formatCurrency(utangOverview.totalOutstanding)} />
              <Row label="Due / overdue customers" value={utangOverview.dueOrOverdueCustomers} highlight={utangOverview.dueOrOverdueCustomers > 0} />
              <Row
                label="Average payment time"
                value={utangOverview.avgPaymentDays ? `${Math.round(utangOverview.avgPaymentDays)} days` : '—'}
              />
              <Row label="High-risk accounts" value={utangOverview.highRiskAccounts} highlight={utangOverview.highRiskAccounts > 0} />
            </CardBody>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader title="Sales Trend" subtitle="Last 14 days" />
        <CardBody>
          <SalesTrendChart data={salesTrend} />
        </CardBody>
      </Card>

      <RecentTransactions sales={sales.slice(-5).reverse()} />
    </div>
  );
}

function StaffDashboard() {
  const { sales } = useData();
  const { todayOverview } = useStoreAnalytics();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-paper-900">Kumusta, tindera?</h2>
        <p className="text-sm text-paper-500">Here's today so far.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="Today's Sales" value={formatCurrency(todayOverview.todaysSales)} tone="brand" />
        <StatTile label="Transactions" value={todayOverview.transactionCount} />
        <StatTile label="Cash Collected" value={formatCurrency(todayOverview.cashCollected)} tone="good" />
      </div>

      <Card>
        <CardBody className="flex flex-col items-center gap-3 py-8 text-center">
          <ShoppingCart size={28} className="text-brand-500" />
          <div>
            <p className="text-sm font-medium text-paper-900">Ready to ring up a sale?</p>
            <p className="text-xs text-paper-500">Tap products, pick a payment type, and you're done.</p>
          </div>
          <Link to="/new-sale">
            <Button size="lg">Start New Sale</Button>
          </Link>
        </CardBody>
      </Card>

      <RecentTransactions sales={sales.slice(-5).reverse()} />
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-paper-500">{label}</span>
      <span className={highlight ? 'font-semibold text-brand-600' : 'font-medium text-paper-800'}>{value}</span>
    </div>
  );
}

function RecentTransactions({ sales }: { sales: import('@/types/domain').Sale[] }) {
  return (
    <Card>
      <CardHeader
        title="Recent Transactions"
        action={
          <Link to="/sales" className="text-xs font-medium text-brand-600 hover:underline">
            View all
          </Link>
        }
      />
      <CardBody className="p-0">
        {sales.length === 0 ? (
          <div className="p-5">
            <p className="text-sm text-paper-500">No sales recorded yet today.</p>
          </div>
        ) : (
          <ul className="divide-y divide-paper-100">
            {sales.map((sale) => (
              <li key={sale.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-paper-900">{sale.transactionNumber}</p>
                  <p className="text-xs text-paper-500">{formatDateTime(sale.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-paper-900">{formatCurrency(sale.total)}</p>
                  <p className="text-xs capitalize text-paper-500">{sale.paymentType}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
