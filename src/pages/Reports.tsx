import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useData } from '@/context/DataContext';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { SalesTrendChart } from '@/components/domain/SalesTrendChart';
import { buildSalesTrend } from '@/lib/analytics';
import { formatCurrency } from '@/lib/format';
import { AGING_META } from '@/lib/statusStyles';
import type { AgingBucket, InventoryStatus } from '@/types/domain';

const STATUS_COLORS: Record<InventoryStatus, string> = {
  healthy: '#45983a',
  'low-stock': '#d9a404',
  reorder: '#e8590c',
  'slow-moving': '#a48a63',
  'out-of-stock': '#c92a2a',
};

export default function Reports() {
  const { products, sales, now } = useData();
  const { velocities, inventoryStatuses, customerSummaries } = useStoreAnalytics();

  const trend30 = useMemo(() => buildSalesTrend(sales, 30, now), [sales, now]);

  const topMovers = useMemo(() => {
    return [...products]
      .map((p) => ({ name: p.name, units: velocities.get(p.id)?.unitsSoldInWindow ?? 0 }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 8);
  }, [products, velocities]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<InventoryStatus, number> = {
      healthy: 0,
      'low-stock': 0,
      reorder: 0,
      'slow-moving': 0,
      'out-of-stock': 0,
    };
    for (const p of products) counts[inventoryStatuses.get(p.id)!] += 1;
    return (Object.entries(counts) as [InventoryStatus, number][])
      .filter(([, count]) => count > 0)
      .map(([status, count]) => ({ status, count }));
  }, [products, inventoryStatuses]);

  const agingBreakdown = useMemo(() => {
    const totals: Record<AgingBucket, number> = { current: 0, aging: 0, overdue: 0, critical: 0 };
    for (const { summary } of customerSummaries) {
      if (summary.outstandingBalance > 0) totals[summary.agingBucket] += summary.outstandingBalance;
    }
    return (Object.entries(totals) as [AgingBucket, number][]).map(([bucket, amount]) => ({
      bucket,
      label: AGING_META[bucket].label,
      amount,
    }));
  }, [customerSummaries]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Reports</h2>
        <p className="text-sm text-paper-500">Trends behind the day-to-day numbers.</p>
      </div>

      <Card>
        <CardHeader title="Sales Trend" subtitle="Last 30 days" />
        <CardBody>
          <SalesTrendChart data={trend30} />
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Top Moving Products" subtitle="Units sold, last 30 days" />
          <CardBody>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topMovers} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid stroke="#ece3d2" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#82694a' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  tick={{ fontSize: 11, fill: '#453830' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #ece3d2', fontSize: 12 }} />
                <Bar dataKey="units" fill="#f5591a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Inventory Health" subtitle="Products by status" />
          <CardBody className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusBreakdown} dataKey="count" nameKey="status" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {statusBreakdown.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #ece3d2', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Utang Aging Breakdown" subtitle="Outstanding balance by age bucket" />
        <CardBody>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={agingBreakdown} margin={{ left: -12 }}>
              <CartesianGrid stroke="#ece3d2" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#82694a' }} axisLine={{ stroke: '#ddcfb4' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#82694a' }} axisLine={false} tickLine={false} width={60} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 8, border: '1px solid #ece3d2', fontSize: 12 }} />
              <Bar dataKey="amount" fill="#e8590c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>
    </div>
  );
}