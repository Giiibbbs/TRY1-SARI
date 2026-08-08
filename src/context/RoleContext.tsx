import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Role } from '@/types/domain';

interface RoleContextValue {
  role: Role;
  setRole: (role: Role) => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

const STORAGE_KEY = 'sari-sari:active-role';

function readStoredRole(): Role {
  if (typeof window === 'undefined') return 'owner';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'admin' || stored === 'owner' || stored === 'staff') return stored;
  return 'owner';
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(readStoredRole);

  const setRole = (next: Role) => {
    setRoleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  const value = useMemo(() => ({ role, setRole }), [role]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within RoleProvider');
  return ctx;
}