import { Link } from 'react-router-dom';
import { AlertTriangle, TrendingDown, Wallet } from 'lucide-react';
import type { SmartAlert } from '@/lib/alerts';
import { EmptyState } from '@/components/ui/EmptyState';
import { CheckCircle2 } from 'lucide-react';

const ICONS: Record<SmartAlert['kind'], typeof AlertTriangle> = {
  'low-stock': AlertTriangle,
  'slow-moving': TrendingDown,
  'utang-risk': Wallet,
};

const ICON_CLASSES: Record<SmartAlert['kind'], string> = {
  'low-stock': 'bg-orange-50 text-orange-600',
  'slow-moving': 'bg-paper-200 text-paper-600',
  'utang-risk': 'bg-red-50 text-red-600',
};

export function SmartAlertsList({ alerts }: { alerts: SmartAlert[] }) {
  if (alerts.length === 0) {
    return (
      <EmptyState
        icon={<CheckCircle2 size={28} />}
        title="No urgent alerts right now"
        description="Inventory, utang, and reorder signals will show up here as they need attention."
      />
    );
  }

  return (
    <ul className="divide-y divide-paper-100">
      {alerts.map((alert) => {
        const Icon = ICONS[alert.kind];
        return (
          <li key={alert.id}>
            <Link to={alert.linkTo} className="-mx-1 flex items-start gap-3 rounded-lg px-3 py-3 hover:bg-paper-50/80">
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${ICON_CLASSES[alert.kind]}`}>
                <Icon size={16} />
              </span>
              <span>
                <p className="text-sm font-medium text-paper-900">{alert.title}</p>
                <p className="text-xs text-paper-500">{alert.message}</p>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
