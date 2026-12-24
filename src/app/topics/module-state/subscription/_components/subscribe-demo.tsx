"use client";

import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createStore } from "../../_components/create-store";
import { useStore } from "../../_components/use-store";

// 스토어 자체가 모듈 상태다
const cartStore = createStore({ count: 0 });

function CartCard({ id, title, primary }: { id: "card" | "mini"; title: string; primary?: boolean }) {
  const [state, setState] = useStore(cartStore);

  return (
    <div className="rounded-lg border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-medium">{title}</p>
      <p className="my-2 font-mono text-2xl font-semibold tabular-nums" data-stat={`sub-${id}`}>
        {state.count}
      </p>
      <DemoButton
        variant={primary ? "primary" : "outline"}
        data-action={`sub-add-${id}`}
        onClick={() => setState((prev) => ({ ...prev, count: prev.count + 1 }))}
      >
        담기
      </DemoButton>
    </div>
  );
}

function SubscribeResult() {
  const [{ count }] = useStore(cartStore);
  return (
    <DemoResult>
      {count === 0 ? (
        "담기를 누르면 스토어의 값이 여기에 적힙니다."
      ) : (
        <>
          스토어의 <code>count</code> 값: <strong>{count}</strong>. 두 카드가 같은 알림을 받아 같은 값을 보여 줍니다.
        </>
      )}
    </DemoResult>
  );
}

export function SubscribeDemo() {
  return (
    <LiveDemo
      title="스토어를 구독하는 경우"
      task="어느 카드든 담기를 누르고, 다른 카드의 숫자도 바뀌는지 보세요."
      action={
        <DemoButton variant="quiet" data-action="sub-reset" onClick={() => cartStore.setState({ count: 0 })}>
          초기화
        </DemoButton>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <CartCard id="card" title="상품 카드" primary />
        <CartCard id="mini" title="미니 장바구니" />
      </div>
      <SubscribeResult />
    </LiveDemo>
  );
}
