import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function StatTile({
  label,
  value,
  sub,
  icon,
  tone = 'default',
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'brand' | 'good' | 'risk';
  className?: string;
}) {
  const toneClasses: Record<string, string> = {
    default: 'bg-white border-paper-200',
    brand: 'bg-brand-50 border-brand-200',
    good: 'bg-leaf-50 border-leaf-200',
    risk: 'bg-red-50 border-red-200',
  };

  return (
    <div className={cn('rounded-xl border p-4 shadow-[var(--shadow-card)]', toneClasses[tone], className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-paper-500">{label}</span>
        {icon ? <span className="text-paper-400">{icon}</span> : null}
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-paper-900">{value}</div>
      {sub ? <div className="mt-1 text-xs text-paper-500">{sub}</div> : null}
    </div>
  );
}