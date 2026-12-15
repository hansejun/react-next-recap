import { ChartPanelStatic } from "../_components/chart-panel-static";
import { OrdersHeader, OrdersTable } from "../_components/orders-view";

// 코드 스플리팅 없음: 차트 컴포넌트를 정적으로 import한 페이지
export default function StaticImportPage() {
  return (
    <div className="space-y-3">
      <OrdersHeader />
      <OrdersTable />
      <ChartPanelStatic />
    </div>
  );
}
