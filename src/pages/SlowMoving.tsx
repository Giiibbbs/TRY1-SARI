import { TrendingDown } from 'lucide-react';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { StatTile } from '@/components/ui/StatTile';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatNumber } from '@/lib/format';

export default function SlowMoving() {
  const { slowMovingItems, capitalTiedUp } = useStoreAnalytics();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-paper-900">Slow-Moving Inventory</h2>
        <p className="text-sm text-paper-500">Products that have gone quiet, and the capital sitting on the shelf because of it.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="Slow-Moving Products" value={slowMovingItems.length} />
        <StatTile label="Capital Tied Up" value={formatCurrency(capitalTiedUp)} tone="risk" />
      </div>

      {slowMovingItems.length === 0 ? (
        <Card>
          <CardBody>
            <EmptyState
              icon={<TrendingDown size={28} />}
              title="No slow-moving inventory"
              description="Everything in stock has sold recently."
            />
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {slowMovingItems.map((item) => (
            <Card key={item.product.id}>
              <CardHeader
                title={item.product.name}
                subtitle={`Last sold ${item.daysSinceLastSale ?? '60+'} days ago`}
              />
              <CardBody className="space-y-3">
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <p className="text-xs text-paper-500">Current Stock</p>
                    <p className="font-medium tabular-nums text-paper-900">
                      {formatNumber(item.product.currentStock)} {item.product.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-paper-500">Capital Tied Up</p>
                    <p className="font-semibold tabular-nums text-red-600">{formatCurrency(item.capitalTiedUp)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-paper-500">Recommendation</p>
                  <p className="text-sm text-paper-600">{item.recommendation}</p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}