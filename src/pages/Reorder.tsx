import { ClipboardList } from 'lucide-react';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber } from '@/lib/format';

export default function Reorder() {
  const { reorderRecs } = useStoreAnalytics();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Reorder Recommendations</h2>
        <p className="text-sm text-paper-500">
          Products at or below their reorder point, with a suggested order quantity based on recent sales velocity.
        </p>
      </div>

      {reorderRecs.length === 0 ? (
        <Card>
          <CardBody>
            <EmptyState
              icon={<ClipboardList size={28} />}
              title="Nothing needs reordering right now"
              description="Every product is stocked above its reorder point."
            />
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {reorderRecs.map((rec) => (
            <Card key={rec.product.id}>
              <CardBody className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-brand-600">Reorder Recommendation</p>
                    <h3 className="text-base font-semibold text-paper-900">{rec.product.name}</h3>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <InfoRow label="Current Stock" value={`${formatNumber(rec.product.currentStock)} ${rec.product.unit}`} />
                  <InfoRow label="Reorder Point" value={`${formatNumber(rec.product.reorderPoint)} ${rec.product.unit}`} />
                  <InfoRow
                    label="Average Daily Sales"
                    value={`${rec.velocity.avgDailyVelocity.toFixed(1)} ${rec.product.unit}/day`}
                  />
                  <InfoRow
                    label="Estimated Stockout"
                    value={rec.estimatedDaysUntilStockout !== null ? `~${rec.estimatedDaysUntilStockout} days` : 'Unknown'}
                  />
                </div>

                <div className="rounded-lg bg-brand-50 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-brand-700">Recommendation</p>
                  <p className="text-lg font-semibold text-brand-800">
                    Order {formatNumber(rec.suggestedOrderQuantity)} {rec.product.unit}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-paper-500">Reason</p>
                  <p className="text-sm text-paper-600">{rec.reason}</p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-paper-500">{label}</p>
      <p className="font-medium tabular-nums text-paper-900">{value}</p>
    </div>
  );
}