import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAdminData } from '@/context/AdminDataContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/format';

export default function StoreDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { stores, setStoreStatus } = useAdminData();
  const store = stores.find((s) => s.id === id);

  if (!store) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-paper-500 hover:text-paper-800">
          <ArrowLeft size={15} /> Back
        </button>
        <Card>
          <CardBody>
            <p className="text-sm text-paper-600">Store not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-4">
      <Link to="/admin/stores" className="flex items-center gap-1 text-sm text-paper-500 hover:text-paper-800">
        <ArrowLeft size={15} /> Store Accounts
      </Link>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-paper-900">{store.name}</h2>
        <Badge tone={store.status === 'active' ? 'good' : 'risk'}>{store.status === 'active' ? 'Active' : 'Inactive'}</Badge>
      </div>

      <Card>
        <CardHeader title="Store Information" />
        <CardBody className="space-y-2.5 text-sm">
          <Row label="Owner" value={store.ownerName} />
          <Row label="Contact Number" value={store.contactNumber} />
          <Row label="Address" value={store.address} />
          <Row label="Staff Accounts" value={String(store.staffCount)} />
          <Row label="Registered" value={formatDate(store.createdAt)} />
        </CardBody>
      </Card>

      <div className="flex gap-2">
        {store.status === 'active' ? (
          <Button variant="danger" onClick={() => setStoreStatus(store.id, 'inactive')}>
            Deactivate Store
          </Button>
        ) : (
          <Button onClick={() => setStoreStatus(store.id, 'active')}>Reactivate Store</Button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-paper-100 py-1.5 last:border-0">
      <span className="text-paper-500">{label}</span>
      <span className="font-medium text-paper-900">{value}</span>
    </div>
  );
}