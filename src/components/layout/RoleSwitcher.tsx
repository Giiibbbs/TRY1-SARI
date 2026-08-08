import { useRole } from '@/context/RoleContext';
import type { Role } from '@/types/domain';
import { cn } from '@/lib/cn';

const OPTIONS: { role: Role; label: string }[] = [
  { role: 'admin', label: 'System Admin' },
  { role: 'owner', label: 'Store Owner' },
  { role: 'staff', label: 'Store Staff' },
];

export function RoleSwitcher({ className }: { className?: string }) {
  const { role, setRole } = useRole();

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-paper-400">
        Preview role (dev only)
      </span>
      <div className="flex rounded-lg border border-paper-300 bg-paper-100 p-0.5">
        {OPTIONS.map((opt) => (
          <button
            key={opt.role}
            onClick={() => setRole(opt.role)}
            className={cn(
              'flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
              role === opt.role ? 'bg-white text-paper-900 shadow-sm' : 'text-paper-500 hover:text-paper-800',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}