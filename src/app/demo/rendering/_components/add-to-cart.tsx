"use client";

import { useEffect, useState } from "react";
import { mark } from "./marks";

/** 하이드레이션이 끝나야 동작하는 버튼. 마운트 effect가 실행된 시각을 "상호작용 가능" 시점으로 기록한다. */
export function AddToCart() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    mark("interactive");
  }, []);

  return (
    <button
      type="button"
      onClick={() => setCount((value) => value + 1)}
      className="mt-2 rounded bg-neutral-900 px-3 py-1 text-xs text-white"
    >
      장바구니 담기{count > 0 && ` (${count})`}
    </button>
  );
}
