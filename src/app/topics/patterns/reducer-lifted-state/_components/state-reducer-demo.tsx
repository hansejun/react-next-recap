"use client";

import { useState } from "react";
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

const stepButton =
  "rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-700 dark:hover:bg-neutral-900";

/** useCart({ reducer })로 기본 전이에 "수량 최대 5개" 규칙을 덧붙이는 예 */
export function StateReducerDemo() {
  const [limited, setLimited] = useState(false);
  const { state, setQuantity } = useCart({ reducer: limited ? limitedReducer : cartReducer });
  const item = state.items[0];

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={limited} onChange={(e) => setLimited(e.target.checked)} />
        reducer를 넘겨 수량 최대 {MAX_QUANTITY}개로 제한
      </label>
      <div className="flex items-center gap-2">
        <span>{item.name}</span>
        <button type="button" disabled={item.quantity <= 1} onClick={() => setQuantity(item.id, item.quantity - 1)} className={stepButton}>
          −
        </button>
        <span data-stat="limit-qty" className="w-6 text-center font-mono tabular-nums">
          {item.quantity}
        </span>
        <button type="button" data-action="limit-plus" onClick={() => setQuantity(item.id, item.quantity + 1)} className={stepButton}>
          +
        </button>
        <span className="text-xs text-neutral-500">{getTotal(state).toLocaleString()}원</span>
      </div>
      <p className="text-xs text-neutral-500">
        {limited
          ? `+를 계속 눌러도 ${MAX_QUANTITY}개에서 멈춘다. 훅 코드는 바뀌지 않았다.`
          : "제한이 없다. 체크하면 사용자가 넘긴 reducer가 기본 전이 뒤에 제한을 덧붙인다."}
      </p>
    </div>
  );
}
