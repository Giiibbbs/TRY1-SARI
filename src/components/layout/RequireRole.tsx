import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import type { Role } from '@/types/domain';

/**
 * Frontend-only route gate for demoing role separation. Real access control
 * must be enforced by the backend once authentication exists — this only
 * keeps the prototype's navigation honest.
 */
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { role } = useRole();
  if (!roles.includes(role)) {
    return <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }
  return <>{children}</>;
}
