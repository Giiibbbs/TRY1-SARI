import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Store, StoreStatus } from '@/types/domain';
import { MOCK_STORES } from '@/mock/stores';
import { generateId } from '@/lib/ids';

interface AdminDataContextValue {
  stores: Store[];
  registerStore: (input: Omit<Store, 'id' | 'createdAt' | 'status'>) => Store;
  setStoreStatus: (storeId: string, status: StoreStatus) => void;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState<Store[]>(MOCK_STORES);

  const registerStore = useCallback((input: Omit<Store, 'id' | 'createdAt' | 'status'>): Store => {
    const store: Store = { ...input, id: generateId('store'), status: 'active', createdAt: new Date().toISOString() };
    setStores((prev) => [store, ...prev]);
    return store;
  }, []);

  const setStoreStatus = useCallback((storeId: string, status: StoreStatus) => {
    setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, status } : s)));
  }, []);

  const value = useMemo(() => ({ stores, registerStore, setStoreStatus }), [stores, registerStore, setStoreStatus]);

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData(): AdminDataContextValue {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be used within AdminDataProvider');
  return ctx;
}