import { ChartPanelLazy } from "../_components/chart-panel-lazy";
import { OrdersHeader, OrdersTable } from "../_components/orders-view";

// 코드 스플리팅 + 미리 받기: 버튼에 마우스를 올리면 차트 코드를 받기 시작하고, 여는 동작은 트랜지션으로 처리한다
export default function LazyPreloadPage() {
  return (
    <div className="space-y-3">
      <OrdersHeader />
      <OrdersTable />
      <ChartPanelLazy preload />
    </div>
  );
}
