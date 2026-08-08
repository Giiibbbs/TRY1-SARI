import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input, Label } from '@/components/ui/Field';
import { MOCK_STORES } from '@/mock/stores';

export default function Settings() {
  const store = MOCK_STORES[0];

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Settings</h2>
        <p className="text-sm text-paper-500">Store profile and preferences.</p>
      </div>

      <Card>
        <CardHeader title="Store Profile" subtitle="Visible to System Admin and used on receipts." />
        <CardBody className="space-y-3">
          <div>
            <Label>Store Name</Label>
            <Input defaultValue={store.name} readOnly />
          </div>
          <div>
            <Label>Owner</Label>
            <Input defaultValue={store.ownerName} readOnly />
          </div>
          <div>
            <Label>Contact Number</Label>
            <Input defaultValue={store.contactNumber} readOnly />
          </div>
          <div>
            <Label>Address</Label>
            <Input defaultValue={store.address} readOnly />
          </div>
          <p className="text-xs text-paper-400">Store profile editing will be available once accounts are backed by a real database.</p>
        </CardBody>
      </Card>
    </div>
  );
}