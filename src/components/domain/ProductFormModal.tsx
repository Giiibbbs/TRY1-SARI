import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select } from '@/components/ui/Field';
import { useData } from '@/context/DataContext';
import type { Product, Unit } from '@/types/domain';

const UNITS: Unit[] = ['pc', 'sachet', 'pack', 'bottle', 'can', 'kg', 'g', 'liter', 'box'];

export function ProductFormModal({
  open,
  onClose,
  product,
}: {
  open: boolean;
  onClose: () => void;
  product?: Product;
}) {
  const { addProduct, updateProduct } = useData();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [unit, setUnit] = useState<Unit>(product?.unit ?? 'pc');
  const [costPrice, setCostPrice] = useState(String(product?.costPrice ?? ''));
  const [sellingPrice, setSellingPrice] = useState(String(product?.sellingPrice ?? ''));
  const [reorderPoint, setReorderPoint] = useState(String(product?.reorderPoint ?? ''));
  const [currentStock, setCurrentStock] = useState(String(product?.currentStock ?? ''));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!name.trim() || !category.trim() || !sku.trim()) {
      setError('Name, category, and SKU are required.');
      return;
    }
    const cost = Number(costPrice);
    const price = Number(sellingPrice);
    const reorder = Number(reorderPoint);
    const stock = Number(currentStock);
    if ([cost, price, reorder, stock].some((n) => Number.isNaN(n) || n < 0)) {
      setError('Prices, reorder point, and stock must be valid non-negative numbers.');
      return;
    }

    const payload = {
      name: name.trim(),
      category: category.trim(),
      sku: sku.trim(),
      unit,
      costPrice: cost,
      sellingPrice: price,
      reorderPoint: reorder,
      currentStock: stock,
    };

    if (isEdit && product) {
      updateProduct(product.id, payload);
    } else {
      addProduct(payload);
    }
    setError(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Product' : 'Add Product'}
      width="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{isEdit ? 'Save Changes' : 'Add Product'}</Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="p-name">Product Name</Label>
          <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="p-category">Category</Label>
          <Input id="p-category" value={category} onChange={(e) => setCategory(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="p-sku">SKU</Label>
          <Input id="p-sku" value={sku} onChange={(e) => setSku(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="p-unit">Unit</Label>
          <Select id="p-unit" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="p-stock">Current Stock</Label>
          <Input id="p-stock" type="number" min={0} value={currentStock} onChange={(e) => setCurrentStock(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="p-cost">Cost Price</Label>
          <Input id="p-cost" type="number" min={0} step="0.01" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="p-price">Selling Price</Label>
          <Input id="p-price" type="number" min={0} step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="p-reorder">Reorder Point</Label>
          <Input id="p-reorder" type="number" min={0} value={reorderPoint} onChange={(e) => setReorderPoint(e.target.value)} />
        </div>
      </div>
      {error ? <p className="mt-3 text-xs text-red-600">{error}</p> : null}
    </Modal>
  );
}