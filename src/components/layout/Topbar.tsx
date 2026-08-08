import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { getNavForRole } from '@/lib/nav';
import { Badge } from '@/components/ui/Badge';

const ROLE_LABEL: Record<string, string> = {
  admin: 'System Admin',
  owner: 'Store Owner',
  staff: 'Store Staff',
};

function usePageTitle(): string {
  const location = useLocation();
  const { role } = useRole();
  const items = getNavForRole(role);
  const match = items.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );
  return match?.label ?? 'Lista';
}

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const title = usePageTitle();
  const { role } = useRole();

  return (
    <header className="flex h-16 items-center justify-between border-b border-paper-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-md p-2 text-paper-600 hover:bg-paper-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-paper-900 sm:text-lg">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-paper-500 sm:inline">
          {new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}
        </span>
        <Badge tone="brand">{ROLE_LABEL[role]}</Badge>
      </div>
    </header>
  );
}