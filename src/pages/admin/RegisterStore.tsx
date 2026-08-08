import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAdminData } from '@/context/AdminDataContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/Field';

export default function RegisterStore() {
  const { registerStore } = useAdminData();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    if (!name.trim() || !ownerName.trim() || !contactNumber.trim() || !address.trim()) {
      setError('All fields are required.');
      return;
    }
    const store = registerStore({ name: name.trim(), ownerName: ownerName.trim(), contactNumber: contactNumber.trim(), address: address.trim(), staffCount: 0 });
    setError(null);
    setSuccess(true);
    setTimeout(() => navigate(`/admin/stores/${store.id}`), 900);
  };

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Register Store</h2>
        <p className="text-sm text-paper-500">Create a new store account on the platform.</p>
      </div>

      <Card>
        <CardHeader title="Store Details" />
        <CardBody className="space-y-3">
          {success ? (
            <div className="flex items-center gap-2 rounded-lg bg-leaf-50 px-4 py-3 text-sm text-leaf-800">
              <CheckCircle2 size={18} /> Store registered. Redirecting…
            </div>
          ) : (
            <>
              <div>
                <Label htmlFor="s-name">Store Name</Label>
                <Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nanay Baby Sari-Sari Store" />
              </div>
              <div>
                <Label htmlFor="s-owner">Owner Name</Label>
                <Input id="s-owner" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="s-contact">Contact Number</Label>
                <Input id="s-contact" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="09xx xxx xxxx" />
              </div>
              <div>
                <Label htmlFor="s-address">Address</Label>
                <Input id="s-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Purok, Barangay, City" />
              </div>
              {error ? <p className="text-xs text-red-600">{error}</p> : null}
              <Button onClick={handleSubmit} className="w-full sm:w-auto">
                Register Store
              </Button>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}