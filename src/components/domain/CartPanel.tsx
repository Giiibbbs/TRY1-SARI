import { Minus, Plus, Trash2, UserPlus } from 'lucide-react';
import type { Customer, PaymentType, Product } from '@/types/domain';
import { Button } from '@/components/ui/Button';
import { Label, Select } from '@/components/ui/Field';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/cn';

export interface CartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}

const PAYMENT_OPTIONS: { value: PaymentType; label: string }[] = [
  { value: 'paid', label: 'Paid' },
  { value: 'lista', label: 'Lista' },
  { value: 'partial', label: 'Partial' },
];

export function CartPanel({
  lines,
  total,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
  paymentType,
  onPaymentTypeChange,
  customerId,
  onCustomerChange,
  customers,
  onAddCustomer,
  partialAmount,
  onPartialAmountChange,
  onCheckout,
  submitting,
  errorMessage,
}: {
  lines: CartLine[];
  total: number;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  paymentType: PaymentType;
  onPaymentTypeChange: (type: PaymentType) => void;
  customerId: string | null;
  onCustomerChange: (id: string | null) => void;
  customers: Customer[];
  onAddCustomer: () => void;
  partialAmount: string;
  onPartialAmountChange: (value: string) => void;
  onCheckout: () => void;
  submitting: boolean;
  errorMessage: string | null;
}) {
  const customerRequired = paymentType === 'lista' || paymentType === 'partial';
  const paidAmount = paymentType === 'partial' ? Number(partialAmount) || 0 : total;
  const remaining = Math.max(0, Math.round((total - paidAmount) * 100) / 100);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-paper-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-paper-900">Cart</h3>
        {lines.length > 0 ? (
          <button onClick={onClear} className="text-xs font-medium text-paper-400 hover:text-red-600">
            Clear
          </button>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {lines.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 py-10 text-center">
            <p className="text-sm font-medium text-paper-700">Cart is empty</p>
            <p className="text-xs text-paper-400">Tap a product to add it here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-paper-100">
            {lines.map(({ product, quantity, lineTotal }) => (
              <li key={product.id} className="flex items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-paper-900">{product.name}</p>
                  <p className="text-xs text-paper-500">{formatCurrency(product.sellingPrice)} each</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onDecrement(product.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-paper-300 text-paper-600 hover:bg-paper-100"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-5 text-center text-sm font-medium tabular-nums">{quantity}</span>
                  <button
                    onClick={() => onIncrement(product.id)}
                    disabled={quantity >= product.currentStock}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-paper-300 text-paper-600 hover:bg-paper-100 disabled:opacity-40"
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <span className="w-16 shrink-0 text-right text-sm font-semibold tabular-nums text-paper-900">
                  {formatCurrency(lineTotal)}
                </span>
                <button onClick={() => onRemove(product.id)} className="text-paper-300 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3 border-t border-paper-200 px-4 py-4">
        <div className="flex items-center justify-between text-base font-semibold text-paper-900">
          <span>Total</span>
          <span className="tabular-nums">{formatCurrency(total)}</span>
        </div>

        <div>
          <Label>Payment Type</Label>
          <div className="grid grid-cols-3 gap-1.5">
            {PAYMENT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onPaymentTypeChange(opt.value)}
                className={cn(
                  'rounded-lg border px-2 py-2 text-sm font-medium transition-colors',
                  paymentType === opt.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-paper-300 text-paper-600 hover:bg-paper-100',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {paymentType === 'partial' ? (
          <div>
            <Label htmlFor="partial-amount">Amount Paid</Label>
            <input
              id="partial-amount"
              type="number"
              min={0}
              step="0.01"
              value={partialAmount}
              onChange={(e) => onPartialAmountChange(e.target.value)}
              placeholder="0.00"
              className="h-10 w-full rounded-lg border border-paper-300 px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <p className="mt-1 text-xs text-paper-500">
              Remaining: <span className="font-medium text-paper-800">{formatCurrency(remaining)}</span>
            </p>
          </div>
        ) : null}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Label>
              Customer {customerRequired ? <span className="text-red-500">*</span> : <span className="text-paper-400">(optional)</span>}
            </Label>
            <button onClick={onAddCustomer} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
              <UserPlus size={12} /> New
            </button>
          </div>
          <Select value={customerId ?? ''} onChange={(e) => onCustomerChange(e.target.value || null)}>
            <option value="">{customerRequired ? 'Select a customer…' : 'Walk-in / cash customer'}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        {errorMessage ? <p className="text-xs font-medium text-red-600">{errorMessage}</p> : null}

        <Button size="lg" className="w-full" disabled={lines.length === 0 || submitting} onClick={onCheckout}>
          {submitting ? 'Saving…' : `Complete Sale · ${formatCurrency(total)}`}
        </Button>
      </div>
    </div>
  );
}