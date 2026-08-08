import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { SalesTrendPoint } from '@/lib/analytics';
import { formatCurrency, formatCurrencyCompact } from '@/lib/format';

export function SalesTrendChart({ data }: { data: SalesTrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5591a" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#f5591a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#ece3d2" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#82694a' }}
          axisLine={{ stroke: '#ddcfb4' }}
          tickLine={false}
          interval={data.length > 10 ? 1 : 0}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#82694a' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatCurrencyCompact(v)}
          width={52}
        />
        <Tooltip
          formatter={(value) => [formatCurrency(Number(value)), 'Sales']}
          contentStyle={{ borderRadius: 8, border: '1px solid #ece3d2', fontSize: 12 }}
        />
        <Area type="monotone" dataKey="total" stroke="#e13f10" strokeWidth={2} fill="url(#salesFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}