"use client";

import { useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { cartReducer, getTotal, useCart, type CartReducer } from "./cart-reducer";

const MAX_QUANTITY = 5;

// 기본 전이를 먼저 계산한 뒤, 사용자가 원하는 제한만 덧붙인다
const limitedReducer: CartReducer = (state, action) => {
  const next = cartReducer(state, action);
  if (action.type !== "setQuantity" && action.type !== "add") return next;
  return {
    ...next,
    items: next.items.map((item) => ({ ...item, quantity: Math.min(item.quantity, MAX_QUANTITY) })),
  };
};

/** useCart({ reducer })로 기본 상태 변경에 "수량 최대 5개" 규칙을 덧붙이는 예 */
export function StateReducerDemo() {
  const [limited, setLimited] = useState(false);
  const { state, setQuantity } = useCart({ reducer: limited ? limitedReducer : cartReducer });
  const item = state.items[0];

  return (
    <LiveDemo
      title="reducer를 넘겨 규칙 덧붙이기"
      task={
        <>
          <strong>+</strong>를 6번 눌러 수량을 올려 보세요. 그다음 제한을 켜고 같은 조작을 해서 달라지는 점을 보세요.
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton
          aria-pressed={limited}
          onClick={() => setLimited((v) => !v)}
          className={limited ? "border-foreground bg-foreground text-background hover:bg-foreground" : ""}
        >
          수량 최대 {MAX_QUANTITY}개 제한 {limited ? "(켬)" : "(끔)"}
        </DemoButton>
        <span className="text-sm text-neutral-700 dark:text-neutral-300">제한은 사용자가 넘기는 reducer가 맡습니다.</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="font-medium">{item.name}</span>
        <DemoButton disabled={item.quantity <= 1} onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label="수량 줄이기" className="w-9 justify-center px-0">
          −
        </DemoButton>
        <span data-stat="limit-qty" className="w-8 text-center font-mono text-base font-semibold tabular-nums">
          {item.quantity}
        </span>
        <DemoButton variant="primary" data-action="limit-plus" onClick={() => setQuantity(item.id, item.quantity + 1)} aria-label="수량 늘리기" className="w-9 justify-center px-0">
          +
        </DemoButton>
        <span className="text-sm text-neutral-700 dark:text-neutral-300">{getTotal(state).toLocaleString()}원</span>
      </div>
      <DemoResult className="min-h-[4.5rem]">
        {limited ? (
          item.quantity >= MAX_QUANTITY ? (
            <p>
              +를 계속 눌러도 {MAX_QUANTITY}개에서 멈춥니다. <code>useCart</code> 코드는 바뀌지 않았고, 넘긴 reducer가 제한을 덧붙였습니다.
            </p>
          ) : (
            <p>제한이 켜졌습니다. +를 눌러 {MAX_QUANTITY}개를 넘겨 보세요. 넘어가지 않고 {MAX_QUANTITY}개에서 멈춥니다.</p>
          )
        ) : item.quantity > MAX_QUANTITY ? (
          <p>제한이 없어 수량이 {item.quantity}개까지 올라갔습니다. 이제 제한을 켜고 +를 눌러 보세요.</p>
        ) : (
          <p>제한이 없는 기본 동작입니다. +를 계속 누르면 수량이 끝없이 올라갑니다.</p>
        )}
      </DemoResult>
    </LiveDemo>
  );
}
