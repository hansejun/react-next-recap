"use client";

import { useEffect, useRef, useState } from "react";
import { wrapTextNodes } from "./fake-dom";

// 하이드레이션이 끝난 뒤 번역 확장이 실행되는 상황.
// safe가 false이면 갱신되는 텍스트가 <p>의 직접 자식이고, true이면 <span> 안에 있다.
export function TranslatableCounter({ safe }: { safe: boolean }) {
  const [count, setCount] = useState(0);
  const [shown, setShown] = useState(0);
  const ref = useRef<HTMLParagraphElement>(null);

  // 화면(DOM)에 실제로 보이는 숫자를 읽어, state와 얼마나 어긋났는지 확인한다
  useEffect(() => {
    const timer = setInterval(() => {
      const text = ref.current?.textContent ?? "";
      setShown(Number(text.match(/\d+/)?.[0] ?? 0));
    }, 200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      <p ref={ref} data-probe="counter" className="rounded-md border border-neutral-200 p-3">
        {safe ? (
          <>
            횟수: <span>{count}</span>
          </>
        ) : (
          <>횟수: {count}</>
        )}
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => wrapTextNodes('[data-probe="counter"]')}
          className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
        >
          번역 확장 실행
        </button>
        <button
          type="button"
          data-action="increment"
          onClick={() => setCount((c) => c + 1)}
          className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
        >
          +1
        </button>
      </div>
      <p className="mt-3 text-xs text-neutral-500">
        state {count} / 화면에 반영되지 않은 클릭 <span data-stat="lost">{count - shown}</span>회
      </p>
    </div>
  );
}
