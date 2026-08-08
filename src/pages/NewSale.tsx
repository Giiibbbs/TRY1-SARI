import { useMemo, useState } from 'react';
import { Search, CheckCircle2, X } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useRole } from '@/context/RoleContext';
import { ProductTile } from '@/components/domain/ProductTile';
import { CartPanel, type CartLine } from '@/components/domain/CartPanel';
import { AddCustomerModal } from '@/components/domain/AddCustomerModal';
import type { PaymentType, Sale } from '@/types/domain';

interface CartState {
  [productId: string]: number;
}

export default function NewSale() {
  const { products, customers, createSale } = useData();
  const { role } = useRole();

  const [cart, setCart] = useState<CartState>({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [paymentType, setPaymentType] = useState<PaymentType>('paid');
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [partialAmount, setPartialAmount] = useState('');
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(() => Array.from(new Set(products.map((p) => p.category))).sort(), [products]);

  const visibleProducts = useMemo(() => {
    let list = products;
    if (category === 'quick') list = list.filter((p) => p.isQuickTap);
    else if (category !== 'all') list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    return [...list].sort((a, b) => Number(b.isQuickTap) - Number(a.isQuickTap));
  }, [products, category, search]);

  const lines: CartLine[] = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([productId, quantity]) => {
          const product = products.find((p) => p.id === productId)!;
          return { product, quantity, lineTotal: Math.round(product.sellingPrice * quantity * 100) / 100 };
        }),
    [cart, products],
  );

  const total = useMemo(() => Math.round(lines.reduce((s, l) => s + l.lineTotal, 0) * 100) / 100, [lines]);

  function addToCart(productId: string) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    setCompletedSale(null);
    setCart((prev) => {
      const current = prev[productId] ?? 0;
      if (current >= product.currentStock) return prev;
      return { ...prev, [productId]: current + 1 };
    });
  }

  function increment(productId: string) {
    addToCart(productId);
  }

  function decrement(productId: string) {
    setCart((prev) => {
      const current = prev[productId] ?? 0;
      if (current <= 1) {
        const { [productId]: _omit, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: current - 1 };
    });
  }

  function remove(productId: string) {
    setCart((prev) => {
      const { [productId]: _omit, ...rest } = prev;
      return rest;
    });
  }

  function clearCart() {
    setCart({});
    setPaymentType('paid');
    setCustomerId(null);
    setPartialAmount('');
    setErrorMessage(null);
  }

  function handlePaymentTypeChange(type: PaymentType) {
    setPaymentType(type);
    setErrorMessage(null);
    if (type !== 'partial') setPartialAmount('');
    if (type === 'paid') setCustomerId(null);
  }

  function handleCheckout() {
    setErrorMessage(null);
    setSubmitting(true);

    const result = createSale({
      items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
      customerId,
      paymentType,
      amountPaid: paymentType === 'partial' ? Number(partialAmount) || 0 : undefined,
      cashierRole: role === 'admin' ? 'owner' : role,
    });

    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    setCompletedSale(result.sale);
    setCart({});
    setPaymentType('paid');
    setCustomerId(null);
    setPartialAmount('');
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col gap-4 lg:h-[calc(100vh-6rem)] lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col">
        {completedSale ? (
          <div className="mb-3 flex items-center justify-between rounded-xl border border-leaf-200 bg-leaf-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-leaf-600" />
              <p className="text-sm font-medium text-leaf-800">
                Sale {completedSale.transactionNumber} saved successfully.
              </p>
            </div>
            <button onClick={() => setCompletedSale(null)} className="text-leaf-500 hover:text-leaf-700">
              <X size={16} />
            </button>
          </div>
        ) : null}

        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="h-10 w-full rounded-lg border border-paper-300 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <CategoryChip label="Quick Picks" active={category === 'quick'} onClick={() => setCategory('quick')} />
            <CategoryChip label="All" active={category === 'all'} onClick={() => setCategory('all')} />
            {categories.map((c) => (
              <CategoryChip key={c} label={c} active={category === c} onClick={() => setCategory(c)} />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto rounded-xl border border-paper-200 bg-paper-50 p-3">
          {visibleProducts.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-paper-500">No products match your search.</div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {visibleProducts.map((product) => (
                <ProductTile
                  key={product.id}
                  product={product}
                  quantityInCart={cart[product.id] ?? 0}
                  onTap={() => addToCart(product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-full shrink-0 rounded-xl border border-paper-200 bg-white lg:w-80">
        <CartPanel
          lines={lines}
          total={total}
          onIncrement={increment}
          onDecrement={decrement}
          onRemove={remove}
          onClear={clearCart}
          paymentType={paymentType}
          onPaymentTypeChange={handlePaymentTypeChange}
          customerId={customerId}
          onCustomerChange={setCustomerId}
          customers={customers}
          onAddCustomer={() => setShowAddCustomer(true)}
          partialAmount={partialAmount}
          onPartialAmountChange={setPartialAmount}
          onCheckout={handleCheckout}
          submitting={submitting}
          errorMessage={errorMessage}
        />
      </div>

      <AddCustomerModal
        open={showAddCustomer}
        onClose={() => setShowAddCustomer(false)}
        onCreated={(customer) => setCustomerId(customer.id)}
      />
    </div>
  );
}

function CategoryChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-paper-300 bg-white text-paper-600 hover:bg-paper-100'
      }`}
    >
      {label}
    </button>
  );
}