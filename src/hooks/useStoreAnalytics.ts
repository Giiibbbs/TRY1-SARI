import { useMemo } from 'react';
import { useData } from '@/context/DataContext';
import { calculateAllVelocities } from '@/lib/velocity';
import { getReorderRecommendations, getInventoryStatus } from '@/lib/reorder';
import { getSlowMovingInventory, calculateInventoryValue, calculateCapitalTiedUpInSlowMoving } from '@/lib/slowMoving';
import { computeCustomerCreditSummary } from '@/lib/risk';
import { computeTodayOverview, computeUtangOverview, buildSalesTrend } from '@/lib/analytics';
import { buildSmartAlerts } from '@/lib/alerts';

export function useStoreAnalytics() {
  const { products, customers, sales, ledger, now } = useData();

  const velocities = useMemo(
    () => calculateAllVelocities(sales, products.map((p) => p.id), now),
    [sales, products, now],
  );

  const inventoryStatuses = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getInventoryStatus>>();
    for (const p of products) map.set(p.id, getInventoryStatus(p, velocities.get(p.id)!));
    return map;
  }, [products, velocities]);

  const reorderRecs = useMemo(() => getReorderRecommendations(products, velocities), [products, velocities]);

  const slowMovingItems = useMemo(() => getSlowMovingInventory(products, velocities), [products, velocities]);

  const inventoryValue = useMemo(() => calculateInventoryValue(products), [products]);

  const capitalTiedUp = useMemo(() => calculateCapitalTiedUpInSlowMoving(slowMovingItems), [slowMovingItems]);

  const customerSummaries = useMemo(
    () =>
      customers.map((customer) => ({
        customer,
        summary: computeCustomerCreditSummary(
          customer.id,
          ledger.filter((e) => e.customerId === customer.id),
          now,
        ),
      })),
    [customers, ledger, now],
  );

  const todayOverview = useMemo(() => computeTodayOverview(sales, now), [sales, now]);

  const utangOverview = useMemo(
    () => computeUtangOverview(customerSummaries.map((c) => c.summary)),
    [customerSummaries],
  );

  const salesTrend = useMemo(() => buildSalesTrend(sales, 14, now), [sales, now]);

  const smartAlerts = useMemo(
    () => buildSmartAlerts(reorderRecs, slowMovingItems, customerSummaries),
    [reorderRecs, slowMovingItems, customerSummaries],
  );

  return {
    velocities,
    inventoryStatuses,
    reorderRecs,
    slowMovingItems,
    inventoryValue,
    capitalTiedUp,
    customerSummaries,
    todayOverview,
    utangOverview,
    salesTrend,
    smartAlerts,
    now,
  };
}