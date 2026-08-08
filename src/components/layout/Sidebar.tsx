import { NavLink } from 'react-router-dom';
import { Store } from 'lucide-react';
import { useRole } from '@/context/RoleContext';
import { getNavForRole } from '@/lib/nav';
import { RoleSwitcher } from './RoleSwitcher';
import { cn } from '@/lib/cn';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { role } = useRole();
  const items = getNavForRole(role);

  return (
    <div className="flex h-full flex-col bg-paper-900 text-paper-100">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
          <Store size={18} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-white">Lista</p>
          <p className="text-[11px] text-paper-400">Sari-Sari Store System</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive ? 'bg-brand-500/15 text-brand-300' : 'text-paper-300 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <item.icon size={17} strokeWidth={2} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        <RoleSwitcher />
      </div>
    </div>
  );
}
