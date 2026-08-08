import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Boxes,
  Package,
  Users,
  Wallet,
  TrendingDown,
  ClipboardList,
  BarChart3,
  Settings,
  Store,
  Building2,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/types/domain';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const OWNER_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/new-sale', label: 'New Sale', icon: ShoppingCart },
  { to: '/sales', label: 'Sales History', icon: Receipt },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/utang-aging', label: 'Utang Aging', icon: Wallet },
  { to: '/reorder', label: 'Reorder Suggestions', icon: ClipboardList },
  { to: '/slow-moving', label: 'Slow-Moving Inventory', icon: TrendingDown },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const STAFF_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Sales Home', icon: LayoutDashboard, end: true },
  { to: '/new-sale', label: 'New Sale', icon: ShoppingCart },
  { to: '/sales', label: 'Sales History', icon: Receipt },
  { to: '/customers', label: 'Customers', icon: Users },
];

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/stores', label: 'Stores', icon: Store },
  { to: '/admin/stores/register', label: 'Register Store', icon: Building2 },
];

export function getNavForRole(role: Role): NavItem[] {
  if (role === 'admin') return ADMIN_NAV;
  if (role === 'staff') return STAFF_NAV;
  return OWNER_NAV;
}