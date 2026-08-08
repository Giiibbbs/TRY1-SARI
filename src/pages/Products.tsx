import { useMemo, useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useRole } from '@/context/RoleContext';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, THead, TBody, Tr, Th, Td } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductFormModal } from '@/components/domain/ProductFormModal';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { Product } from '@/types/domain';

export default function Products() {
  const { products } = useData();
  const { role } = useRole();
  const isOwner = role === 'owner';

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const rows = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name)),
    [products, search],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-paper-900">Products</h2>
          <p className="text-sm text-paper-500">Manage what's for sale, its pricing, and reorder point.</p>
        </div>
        {isOwner ? (
          <Button onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Product
          </Button>
        ) : null}
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="h-10 w-full rounded-lg border border-paper-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <Card>
        {rows.length === 0 ? (
          <CardBody>
            <EmptyState title="No products found" description="Try a different search." />
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Product</Th>
                <Th>Category</Th>
                <Th>SKU</Th>
                <Th>Unit</Th>
                {isOwner ? <Th className="text-right">Cost Price</Th> : null}
                <Th className="text-right">Selling Price</Th>
                <Th className="text-right">Reorder Point</Th>
                <Th className="text-right">Stock</Th>
                {isOwner ? <Th></Th> : null}
              </Tr>
            </THead>
            <TBody>
              {rows.map((product) => (
                <Tr key={product.id}>
                  <Td className="font-medium text-paper-900">{product.name}</Td>
                  <Td className="text-paper-500">{product.category}</Td>
                  <Td className="text-paper-500">{product.sku}</Td>
                  <Td className="text-paper-500">{product.unit}</Td>
                  {isOwner ? <Td className="text-right tabular-nums text-paper-500">{formatCurrency(product.costPrice)}</Td> : null}
                  <Td className="text-right tabular-nums">{formatCurrency(product.sellingPrice)}</Td>
                  <Td className="text-right tabular-nums text-paper-500">{formatNumber(product.reorderPoint)}</Td>
                  <Td className="text-right tabular-nums">{formatNumber(product.currentStock)}</Td>
                  {isOwner ? (
                    <Td>
                      <button
                        onClick={() => setEditing(product)}
                        className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
                      >
                        <Pencil size={13} /> Edit
                      </button>
                    </Td>
                  ) : null}
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      {isOwner ? (
        <>
          <ProductFormModal open={showAdd} onClose={() => setShowAdd(false)} />
          {editing ? <ProductFormModal open onClose={() => setEditing(null)} product={editing} /> : null}
        </>
      ) : null}
    </div>
  );
}