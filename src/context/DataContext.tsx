import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type {
  Customer,
  CreditLedgerEntry,
  Payment,
  PaymentType,
  Product,
  Role,
  Sale,
} from '@/types/domain';
import { generateMockDataset } from '@/mock/generate';
import { generateId, generateTransactionNumber } from '@/lib/ids';

export interface CreateSaleItemInput {
  productId: string;
  quantity: number;
}

export interface CreateSaleInput {
  items: CreateSaleItemInput[];
  customerId: string | null;
  paymentType: PaymentType;
  amountPaid?: number;
  cashierRole: Role;
}

export type CreateSaleResult = { ok: true; sale: Sale } | { ok: false; error: string };
export type ActionResult = { ok: true } | { ok: false; error: string };

interface DataContextValue {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  ledger: CreditLedgerEntry[];
  now: Date;
  getCustomerBalance: (customerId: string) => number;
  /** Mirrors the future `POST /sales` call: one atomic operation covering the sale, its items, the stock deduction, and any credit ledger entry. */
  createSale: (input: CreateSaleInput) => CreateSaleResult;
  recordPayment: (customerId: string, amount: number, note?: string, recordedByRole?: Role) => ActionResult;
  voidSale: (saleId: string, reason: string) => ActionResult;
  writeOffDebt: (customerId: string, amount?: number, note?: string) => ActionResult;
  addCustomer: (input: { name: string; phone?: string; address?: string }) => Customer;
  updateCustomer: (customerId: string, patch: Partial<Omit<Customer, 'id' | 'createdAt'>>) => void;
  updateProduct: (productId: string, patch: Partial<Omit<Product, 'id' | 'createdAt'>>) => void;
  addProduct: (input: Omit<Product, 'id' | 'createdAt'>) => Product;
}

const DataContext = createContext<DataContextValue | null>(null);

let saleSequence = 10000;

export function DataProvider({ children }: { children: ReactNode }) {
  const [now] = useState(() => new Date());
  const [dataset] = useState(() => generateMockDataset(now));

  const [products, setProducts] = useState<Product[]>(dataset.products);
  const [customers, setCustomers] = useState<Customer[]>(dataset.customers);
  const [sales, setSales] = useState<Sale[]>(dataset.sales);
  const [payments, setPayments] = useState<Payment[]>(dataset.payments);
  const [ledger, setLedger] = useState<CreditLedgerEntry[]>(dataset.ledger);

  const getCustomerBalance = useCallback(
    (customerId: string) => {
      const entries = ledger.filter((e) => e.customerId === customerId);
      if (entries.length === 0) return 0;
      const latest = entries.reduce((a, b) => (new Date(a.createdAt) > new Date(b.createdAt) ? a : b));
      return latest.balanceAfter;
    },
    [ledger],
  );

  const createSale = useCallback(
    (input: CreateSaleInput): CreateSaleResult => {
      if (input.items.length === 0) {
        return { ok: false, error: 'Cart is empty.' };
      }
      if ((input.paymentType === 'lista' || input.paymentType === 'partial') && !input.customerId) {
        return { ok: false, error: 'Select a customer for lista or partial payment.' };
      }

      for (const line of input.items) {
        const product = products.find((p) => p.id === line.productId);
        if (!product) return { ok: false, error: 'Product not found.' };
        if (line.quantity <= 0) return { ok: false, error: 'Invalid quantity.' };
        if (product.currentStock < line.quantity) {
          return { ok: false, error: `Insufficient stock for ${product.name}. Only ${product.currentStock} left.` };
        }
      }

      const saleItems = input.items.map((line) => {
        const product = products.find((p) => p.id === line.productId)!;
        return {
          id: generateId('item'),
          productId: product.id,
          productName: product.name,
          quantity: line.quantity,
          unitPrice: product.sellingPrice,
          unitCost: product.costPrice,
          lineTotal: Math.round(product.sellingPrice * line.quantity * 100) / 100,
        };
      });

      const total = Math.round(saleItems.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;

      let amountPaid = total;
      if (input.paymentType === 'lista') amountPaid = 0;
      if (input.paymentType === 'partial') {
        const paid = input.amountPaid ?? 0;
        if (paid <= 0 || paid >= total) {
          return { ok: false, error: 'Partial amount must be more than ₱0 and less than the total.' };
        }
        amountPaid = paid;
      }
      const amountDue = Math.round((total - amountPaid) * 100) / 100;
      const createdAt = new Date();

      const sale: Sale = {
        id: generateId('sale'),
        transactionNumber: generateTransactionNumber(saleSequence++, createdAt),
        customerId: input.customerId,
        items: saleItems,
        subtotal: total,
        total,
        paymentType: input.paymentType,
        amountPaid,
        amountDue,
        status: 'completed',
        cashierRole: input.cashierRole,
        createdAt: createdAt.toISOString(),
      };

      setProducts((prev) =>
        prev.map((p) => {
          const line = saleItems.find((i) => i.productId === p.id);
          return line ? { ...p, currentStock: p.currentStock - line.quantity } : p;
        }),
      );
      setSales((prev) => [...prev, sale]);

      if (amountDue > 0 && input.customerId) {
        const prevBalance = getCustomerBalance(input.customerId);
        const newBalance = Math.round((prevBalance + amountDue) * 100) / 100;
        setLedger((prev) => [
          ...prev,
          {
            id: generateId('ldg'),
            customerId: input.customerId!,
            saleId: sale.id,
            paymentId: null,
            type: 'charge',
            amount: amountDue,
            balanceAfter: newBalance,
            createdAt: createdAt.toISOString(),
            note: `Sale ${sale.transactionNumber}`,
          },
        ]);
      }

      return { ok: true, sale };
    },
    [products, getCustomerBalance],
  );

  const recordPayment = useCallback(
    (customerId: string, amount: number, note?: string, recordedByRole: Role = 'owner'): ActionResult => {
      if (amount <= 0) return { ok: false, error: 'Enter an amount greater than ₱0.' };
      const prevBalance = getCustomerBalance(customerId);
      if (amount > prevBalance) {
        return { ok: false, error: `Amount exceeds outstanding balance of ₱${prevBalance.toFixed(2)}.` };
      }
      const createdAt = new Date().toISOString();
      const payment: Payment = {
        id: generateId('pay'),
        customerId,
        saleId: null,
        amount,
        createdAt,
        recordedByRole,
        note,
      };
      setPayments((prev) => [...prev, payment]);
      setLedger((prev) => [
        ...prev,
        {
          id: generateId('ldg'),
          customerId,
          saleId: null,
          paymentId: payment.id,
          type: 'payment',
          amount,
          balanceAfter: Math.round((prevBalance - amount) * 100) / 100,
          createdAt,
          note: note ?? 'Payment received',
        },
      ]);
      return { ok: true };
    },
    [getCustomerBalance],
  );

  const voidSale = useCallback((saleId: string, reason: string): ActionResult => {
    const sale = sales.find((s) => s.id === saleId);
    if (!sale) return { ok: false, error: 'Sale not found.' };
    if (sale.status === 'voided') return { ok: false, error: 'Sale is already voided.' };

    const voidedAt = new Date().toISOString();
    setSales((prev) =>
      prev.map((s) => (s.id === saleId ? { ...s, status: 'voided', voidedAt, voidReason: reason } : s)),
    );
    setProducts((prev) =>
      prev.map((p) => {
        const line = sale.items.find((i) => i.productId === p.id);
        return line ? { ...p, currentStock: p.currentStock + line.quantity } : p;
      }),
    );

    if (sale.amountDue > 0 && sale.customerId) {
      const prevBalance = getCustomerBalance(sale.customerId);
      setLedger((prev) => [
        ...prev,
        {
          id: generateId('ldg'),
          customerId: sale.customerId!,
          saleId: sale.id,
          paymentId: null,
          type: 'payment',
          amount: sale.amountDue,
          balanceAfter: Math.max(0, Math.round((prevBalance - sale.amountDue) * 100) / 100),
          createdAt: voidedAt,
          note: `Void reversal for ${sale.transactionNumber}`,
        },
      ]);
    }

    return { ok: true };
  }, [sales, getCustomerBalance]);

  const writeOffDebt = useCallback(
    (customerId: string, amount?: number, note?: string): ActionResult => {
      const balance = getCustomerBalance(customerId);
      const writeOffAmount = amount ?? balance;
      if (writeOffAmount <= 0) return { ok: false, error: 'No outstanding balance to write off.' };
      if (writeOffAmount > balance) return { ok: false, error: 'Write-off amount exceeds outstanding balance.' };

      setLedger((prev) => [
        ...prev,
        {
          id: generateId('ldg'),
          customerId,
          saleId: null,
          paymentId: null,
          type: 'writeoff',
          amount: writeOffAmount,
          balanceAfter: Math.round((balance - writeOffAmount) * 100) / 100,
          createdAt: new Date().toISOString(),
          note: note ?? 'Written off as bad debt',
        },
      ]);
      return { ok: true };
    },
    [getCustomerBalance],
  );

  const addCustomer = useCallback((input: { name: string; phone?: string; address?: string }): Customer => {
    const customer: Customer = {
      id: generateId('cust'),
      name: input.name,
      phone: input.phone,
      address: input.address,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [...prev, customer]);
    return customer;
  }, []);

  const updateCustomer = useCallback((customerId: string, patch: Partial<Omit<Customer, 'id' | 'createdAt'>>) => {
    setCustomers((prev) => prev.map((c) => (c.id === customerId ? { ...c, ...patch } : c)));
  }, []);

  const updateProduct = useCallback((productId: string, patch: Partial<Omit<Product, 'id' | 'createdAt'>>) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
  }, []);

  const addProduct = useCallback((input: Omit<Product, 'id' | 'createdAt'>): Product => {
    const product: Product = { ...input, id: generateId('prod'), createdAt: new Date().toISOString() };
    setProducts((prev) => [...prev, product]);
    return product;
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      products,
      customers,
      sales,
      payments,
      ledger,
      now,
      getCustomerBalance,
      createSale,
      recordPayment,
      voidSale,
      writeOffDebt,
      addCustomer,
      updateCustomer,
      updateProduct,
      addProduct,
    }),
    [products, customers, sales, payments, ledger, now, getCustomerBalance, createSale, recordPayment, voidSale, writeOffDebt, addCustomer, updateCustomer, updateProduct, addProduct],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
