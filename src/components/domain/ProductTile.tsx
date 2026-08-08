import type { Product } from '@/types/domain';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/cn';

export function ProductTile({
  product,
  quantityInCart,
  onTap,
}: {
  product: Product;
  quantityInCart: number;
  onTap: () => void;
}) {
  const outOfStock = product.currentStock <= 0;

  return (
    <button
      onClick={onTap}
      disabled={outOfStock}
      className={cn(
        'relative flex h-24 min-w-0 flex-col justify-between rounded-xl border p-3 text-left transition-all active:scale-[0.97]',
        outOfStock
          ? 'cursor-not-allowed border-paper-200 bg-paper-100 opacity-50'
          : 'border-paper-200 bg-white hover:border-brand-300 hover:shadow-md',
      )}
    >
      {quantityInCart > 0 ? (
        <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white shadow">
          {quantityInCart}
        </span>
      ) : null}
      <p className="line-clamp-2 text-sm font-medium leading-snug text-paper-900">{product.name}</p>
      <div className="flex items-end justify-between">
        <span className="text-sm font-semibold text-brand-600">{formatCurrency(product.sellingPrice)}</span>
        {outOfStock ? (
          <span className="text-[10px] font-medium uppercase text-red-500">Out of stock</span>
        ) : (
          <span className="text-[10px] text-paper-400">{product.currentStock} {product.unit}</span>
        )}
      </div>
    </button>
  );
}