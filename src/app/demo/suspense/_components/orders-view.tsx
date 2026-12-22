// 코드 스플리팅 데모가 함께 쓰는 "주문 관리" 화면 조각. data-mark는 이 조각이 DOM에 도착한 시각을 기록하는 표식이다.

const ORDERS = [
  { id: "A-1042", item: "핸드드립 원두 200g", amount: 18_000, status: "배송 중" },
  { id: "A-1041", item: "드립 서버 600ml", amount: 24_000, status: "배송 완료" },
  { id: "A-1040", item: "종이 필터 100매", amount: 6_500, status: "배송 완료" },
  { id: "A-1039", item: "콜드브루 원액 1L", amount: 21_000, status: "취소" },
];

export function OrdersHeader() {
  return (
    <header data-mark="header" className="space-y-1">
      <h1 className="text-lg font-bold">주문 관리</h1>
      <p className="text-sm text-neutral-500">최근 주문 4건 · 매출 차트는 버튼을 눌러야 열립니다</p>
    </header>
  );
}

export function OrdersTable() {
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b border-neutral-200 text-xs text-neutral-500">
        <tr>
          <th className="py-1.5 font-medium">주문</th>
          <th className="py-1.5 font-medium">상품</th>
          <th className="py-1.5 text-right font-medium">금액</th>
          <th className="py-1.5 text-right font-medium">상태</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-100">
        {ORDERS.map((order) => (
          <tr key={order.id}>
            <td className="py-1.5 font-mono text-xs">{order.id}</td>
            <td className="py-1.5">{order.item}</td>
            <td className="py-1.5 text-right tabular-nums">{order.amount.toLocaleString("ko-KR")}원</td>
            <td className="py-1.5 text-right text-xs text-neutral-500">{order.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ChartSkeleton() {
  return (
    <div data-mark="chartFallback" className="flex h-48 items-center justify-center rounded bg-neutral-50 text-xs text-neutral-400">
      차트 불러오는 중...
    </div>
  );
}

export const chartButtonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-50";
