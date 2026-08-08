import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea, Label } from '@/components/ui/Field';
import { useData } from '@/context/DataContext';
import { formatCurrency } from '@/lib/format';
import type { Sale } from '@/types/domain';

export function VoidSaleModal({ open, onClose, sale }: { open: boolean; onClose: () => void; sale: Sale }) {
  const { voidSale } = useData();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!reason.trim()) {
      setError('A reason is required to void a sale.');
      return;
    }
    const result = voidSale(sale.id, reason.trim());
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Void Sale ${sale.transactionNumber}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleSubmit}>
            Void Sale
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-paper-600">
          This restores {formatCurrency(sale.total)} worth of stock and cannot be undone.
        </p>
        <div>
          <Label htmlFor="void-reason">Reason</Label>
          <Textarea id="void-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="e.g. Wrong items entered" />
          {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
        </div>
      </div>
    </Modal>
  );
}