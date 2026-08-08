import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea, Label } from '@/components/ui/Field';
import { useData } from '@/context/DataContext';
import { formatCurrency } from '@/lib/format';
import type { Customer } from '@/types/domain';

export function WriteOffModal({
  open,
  onClose,
  customer,
  outstandingBalance,
}: {
  open: boolean;
  onClose: () => void;
  customer: Customer;
  outstandingBalance: number;
}) {
  const { writeOffDebt } = useData();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const result = writeOffDebt(customer.id, outstandingBalance, note.trim() || undefined);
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
      title="Write Off Bad Debt"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleSubmit}>
            Write Off {formatCurrency(outstandingBalance)}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-paper-600">
          This marks {customer.name}'s outstanding balance of{' '}
          <span className="font-semibold text-paper-900">{formatCurrency(outstandingBalance)}</span> as uncollectible. This
          cannot be undone.
        </p>
        <div>
          <Label htmlFor="writeoff-note">Reason (optional)</Label>
          <Textarea id="writeoff-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="e.g. Moved away, unreachable for 90+ days" />
        </div>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    </Modal>
  );
}