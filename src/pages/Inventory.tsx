import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useRole } from '@/context/RoleContext';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody } from '@/components/ui/Card';
import { StatTile } from '@/components/ui/StatTile';
import { Table, THead, TBody, Tr, Th, Td } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { InventoryStatusBadge, MoverBadge } from '@/components/domain/StatusBadges';
import { formatCurrency, formatNumber, formatRelativeDays } from '@/lib/format';
import type { InventoryStatus } from '@/types/domain';

const STATUS_FILTERS: { value: InventoryStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'healthy', label: 'Healthy' },
  { value: 'low-stock', label: 'Low Stock' },
  { value: 'reorder', label: 'Reorder' },
  { value: 'slow-moving', label: 'Slow Moving' },
  { value: 'out-of-stock', label: 'Out of Stock' },
];

export default function Inventory() {
  const { products } = useData();
  const { role } = useRole();
  const { velocities, inventoryStatuses, inventoryValue, reorderRecs, slowMovingItems } = useStoreAnalytics();
  const isOwner = role === 'owner';

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<InventoryStatus | 'all'>('all');

  const rows = useMemo(() => {
    return products
      .filter((p) => (status === 'all' ? true : inventoryStatuses.get(p.id) === status))
      .filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, status, search, inventoryStatuses]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Inventory</h2>
        <p className="text-sm text-paper-500">Stock levels, movement, and reorder status across your catalog.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total Products" value={products.length} />
        <StatTile label="Need Reorder" value={reorderRecs.length} tone={reorderRecs.length > 0 ? 'risk' : 'default'} />
        <StatTile label="Slow Moving" value={slowMovingItems.length} />
        {isOwner ? <StatTile label="Inventory Value" value={formatCurrency(inventoryValue)} tone="brand" /> : null}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="h-10 w-full rounded-lg border border-paper-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatus(f.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                status === f.value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-paper-300 bg-white text-paper-600 hover:bg-paper-100'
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
            <EmptyState title="No products found" description="Try a different search or filter." />
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Product</Th>
                <Th>Category</Th>
                <Th className="text-right">Stock</Th>
                <Th className="text-right">Reorder Pt.</Th>
                {isOwner ? <Th className="text-right">Cost</Th> : null}
                <Th className="text-right">Selling Price</Th>
                {isOwner ? <Th className="text-right">Margin</Th> : null}
                <Th>Velocity</Th>
                <Th>Last Sold</Th>
                <Th>Status</Th>
              </Tr>
            </THead>
            <TBody>
              {rows.map((product) => {
                const velocity = velocities.get(product.id)!;
                const st = inventoryStatuses.get(product.id)!;
                return (
                  <Tr key={product.id}>
                    <Td className="font-medium text-paper-900">{product.name}</Td>
                    <Td className="text-paper-500">{product.category}</Td>
                    <Td className="text-right tabular-nums">
                      {formatNumber(product.currentStock)} {product.unit}
                    </Td>
                    <Td className="text-right tabular-nums text-paper-500">{formatNumber(product.reorderPoint)}</Td>
                    {isOwner ? <Td className="text-right tabular-nums text-paper-500">{formatCurrency(product.costPrice)}</Td> : null}
                    <Td className="text-right tabular-nums">{formatCurrency(product.sellingPrice)}</Td>
                    {isOwner ? (
                      <Td className="text-right tabular-nums text-leaf-700">{formatCurrency(product.sellingPrice - product.costPrice)}</Td>
                    ) : null}
                    <Td>
                      <MoverBadge moverClass={velocity.moverClass} />
                    </Td>
                    <Td className="text-paper-500">{velocity.lastSoldAt ? formatRelativeDays(velocity.lastSoldAt) : 'Never'}</Td>
                    <Td>
                      <InventoryStatusBadge status={st} />
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}