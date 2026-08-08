import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Search } from 'lucide-react';
import { useAdminData } from '@/context/AdminDataContext';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, THead, TBody, Tr, Th, Td } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/format';

export default function Stores() {
  const { stores, setStoreStatus } = useAdminData();
  const [search, setSearch] = useState('');

  const rows = stores.filter((s) => s.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-paper-900">Store Accounts</h2>
          <p className="text-sm text-paper-500">Registered stores using the system.</p>
        </div>
        <Link to="/admin/stores/register">
          <Button>
            <Building2 size={16} /> Register Store
          </Button>
        </Link>
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search stores…"
          className="h-10 w-full rounded-lg border border-paper-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <Card>
        {rows.length === 0 ? (
          <CardBody>
            <EmptyState title="No stores found" description="Try a different search." />
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Store</Th>
                <Th>Owner</Th>
                <Th>Contact</Th>
                <Th>Registered</Th>
                <Th>Status</Th>
                <Th></Th>
              </Tr>
            </THead>
            <TBody>
              {rows.map((store) => (
                <Tr key={store.id}>
                  <Td>
                    <Link to={`/admin/stores/${store.id}`} className="font-medium text-paper-900 hover:text-brand-600">
                      {store.name}
                    </Link>
                    <p className="text-xs text-paper-400">{store.address}</p>
                  </Td>
                  <Td className="text-paper-600">{store.ownerName}</Td>
                  <Td className="text-paper-600">{store.contactNumber}</Td>
                  <Td className="text-paper-500">{formatDate(store.createdAt)}</Td>
                  <Td>
                    <Badge tone={store.status === 'active' ? 'good' : 'risk'}>{store.status === 'active' ? 'Active' : 'Inactive'}</Badge>
                  </Td>
                  <Td>
                    {store.status === 'active' ? (
                      <button
                        onClick={() => setStoreStatus(store.id, 'inactive')}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => setStoreStatus(store.id, 'active')}
                        className="text-xs font-medium text-leaf-700 hover:underline"
                      >
                        Reactivate
                      </button>
                    )}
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