import { Link } from 'react-router-dom';
import { Building2, Store as StoreIcon, Users } from 'lucide-react';
import { useAdminData } from '@/context/AdminDataContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { StatTile } from '@/components/ui/StatTile';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/format';

export default function AdminDashboard() {
  const { stores } = useAdminData();
  const active = stores.filter((s) => s.status === 'active');
  const inactive = stores.filter((s) => s.status === 'inactive');
  const totalStaff = stores.reduce((sum, s) => sum + s.staffCount, 0);
  const recent = [...stores].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-paper-900">System Overview</h2>
        <p className="text-sm text-paper-500">All registered sari-sari store accounts on the platform.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total Stores" value={stores.length} icon={<StoreIcon size={16} />} />
        <StatTile label="Active" value={active.length} tone="good" />
        <StatTile label="Inactive" value={inactive.length} tone="risk" />
        <StatTile label="Total Staff Seats" value={totalStaff} icon={<Users size={16} />} />
      </div>

      <Card>
        <CardHeader
          title="Recently Registered"
          action={
            <Link to="/admin/stores/register" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
              <Building2 size={13} /> Register Store
            </Link>
          }
        />
        <CardBody className="p-0">
          <ul className="divide-y divide-paper-100">
            {recent.map((store) => (
              <li key={store.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <Link to={`/admin/stores/${store.id}`} className="text-sm font-medium text-paper-900 hover:text-brand-600">
                    {store.name}
                  </Link>
                  <p className="text-xs text-paper-500">{store.ownerName} · Registered {formatDate(store.createdAt)}</p>
                </div>
                <Badge tone={store.status === 'active' ? 'good' : 'risk'}>{store.status === 'active' ? 'Active' : 'Inactive'}</Badge>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}