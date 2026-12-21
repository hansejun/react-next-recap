"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, useContext } from "react";

// 주문 목록 기능. 서버 응답에서 결제 완료(PAID) 주문만 골라 보여 준다.
// 서버 호출은 FetcherContext의 fetch로 한다. 실제 앱은 전역 fetch를 그대로 쓰고,
// 데모는 이 자리에 가짜 네트워크(mock-network.ts)를 끼운다. MSW가 fetch를 가로채는 것과 같은 자리다.

export interface Order {
  id: number;
  name: string;
  status: "PAID" | "CANCELED";
  amount: number;
}

export interface OrdersResponse {
  orders: Order[];
}

export const FetcherContext = createContext<typeof fetch>((...args) => fetch(...args));

function useOrdersQuery(isPaid: (order: Order) => boolean) {
  const fetcher = useContext(FetcherContext);
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const response = await fetcher("/api/orders");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return (await response.json()) as OrdersResponse;
    },
    // 결제 완료 주문만 남긴다
    select: (data) => data.orders.filter(isPaid),
  });
}

/** 정상 코드: 서버가 주는 값("PAID")과 비교한다 */
export const useOrders = () => useOrdersQuery((order) => order.status === "PAID");

/** 버그가 있는 코드: 소문자 "paid"와 비교해 결제 완료 주문이 하나도 남지 않는다 */
export const useOrdersBuggy = () => useOrdersQuery((order) => (order.status as string) === "paid");

export type UseOrders = () => Pick<ReturnType<typeof useOrders>, "data" | "isPending" | "isError" | "refetch">;

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;

/** 화면. 어떤 훅을 쓸지는 데모가 정한다(실제 코드에서는 useOrders를 import한다) */
export function OrderList({ useOrdersHook }: { useOrdersHook: UseOrders }) {
  const { data, isPending, isError, refetch } = useOrdersHook();
  if (isPending) return <p>불러오는 중…</p>;
  if (isError)
    return (
      <div className="space-y-2">
        <p>주문을 불러오지 못했어요</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded border border-neutral-400 px-2 py-1 text-xs dark:border-neutral-600"
        >
          다시 시도
        </button>
      </div>
    );
  if (!data || data.length === 0) return <p>결제한 주문이 없어요</p>;
  return (
    <section aria-label="결제 완료 주문">
      <p className="font-semibold">결제 완료 {data.length}건</p>
      <ul className="mt-1 space-y-0.5">
        {data.map((order) => (
          <li key={order.id} className="flex justify-between gap-4">
            <span>{order.name}</span>
            <span>{won(order.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 서버가 주는 주문 세 건. 결제 완료 2건, 취소 1건 */
export const ORDERS_FIXTURE: OrdersResponse = {
  orders: [
    { id: 1, name: "무선 키보드", status: "PAID", amount: 39_000 },
    { id: 2, name: "마우스 패드", status: "CANCELED", amount: 12_000 },
    { id: 3, name: "모니터 암", status: "PAID", amount: 59_000 },
  ],
};
