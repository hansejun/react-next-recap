import { ChartPanelLazy } from "../_components/chart-panel-lazy";
import { OrdersHeader, OrdersTable } from "../_components/orders-view";

// 코드 스플리팅 + 트랜지션만: 미리 받지 않고, 여는 동작만 트랜지션으로 처리한다.
// 클릭한 뒤에야 코드를 받기 시작하므로, 트랜지션이 잠깐 기다려도 코드가 오지 않아 결국 fallback이 보이는지 확인한다.
export default function LazyTransitionPage() {
  return (
    <div className="space-y-3">
      <OrdersHeader />
      <OrdersTable />
      <ChartPanelLazy preload={false} transition />
    </div>
  );
}
