import { ChartPanelLazy } from "../_components/chart-panel-lazy";
import { OrdersHeader, OrdersTable } from "../_components/orders-view";

// 코드 스플리팅: 차트 컴포넌트를 lazy + Suspense로 분리한 페이지
export default function LazyImportPage() {
  return (
    <div className="space-y-3">
      <OrdersHeader />
      <OrdersTable />
      <ChartPanelLazy preload={false} />
    </div>
  );
}
