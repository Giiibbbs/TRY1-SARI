import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/Field';
import { useData } from '@/context/DataContext';
import { useRole } from '@/context/RoleContext';
import { formatCurrency } from '@/lib/format';
import type { Customer } from '@/types/domain';

export function RecordPaymentModal({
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
  const { recordPayment } = useData();
  const { role } = useRole();
  const [amount, setAmount] = useState(String(outstandingBalance.toFixed(2)));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleClose = () => {
    setError(null);
    setSuccess(false);
    setAmount(String(outstandingBalance.toFixed(2)));
    onClose();
  };

  const handleSubmit = () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      setError('Enter an amount greater than ₱0.');
      return;
    }
    const result = recordPayment(customer.id, value, undefined, role === 'admin' ? 'owner' : role);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setSuccess(true);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Accept Payment — ${customer.name}`}
      footer={
        success ? (
          <Button onClick={handleClose}>Done</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={outstandingBalance <= 0}>
              Record Payment
            </Button>
          </>
        )
      }
    >
      {success ? (
        <p className="text-sm text-leaf-700">
          Payment of {formatCurrency(Number(amount))} recorded for {customer.name}.
        </p>
      ) : outstandingBalance <= 0 ? (
        <p className="text-sm text-paper-500">{customer.name} has no outstanding balance.</p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-paper-600">
            Outstanding balance: <span className="font-semibold text-paper-900">{formatCurrency(outstandingBalance)}</span>
          </p>
          <div>
            <Label htmlFor="pay-amount">Amount Received</Label>
            <Input
              id="pay-amount"
              type="number"
              min={0}
              max={outstandingBalance}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
            {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
          </div>
        </div>
      )}
    </Modal>
  );
}