import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/Field';
import { useData } from '@/context/DataContext';
import type { Customer } from '@/types/domain';

export function AddCustomerModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (customer: Customer) => void;
}) {
  const { addCustomer } = useData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Customer name is required.');
      return;
    }
    const customer = addCustomer({ name: name.trim(), phone: phone.trim() || undefined, address: address.trim() || undefined });
    setName('');
    setPhone('');
    setAddress('');
    setError(null);
    onCreated(customer);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Customer"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save Customer</Button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <Label htmlFor="cust-name">Name</Label>
          <Input id="cust-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aling Fely" autoFocus />
          {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
        </div>
        <div>
          <Label htmlFor="cust-phone">Phone (optional)</Label>
          <Input id="cust-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xx xxx xxxx" />
        </div>
        <div>
          <Label htmlFor="cust-address">Address (optional)</Label>
          <Input id="cust-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Purok, Barangay" />
        </div>
      </div>
    </Modal>
  );
}