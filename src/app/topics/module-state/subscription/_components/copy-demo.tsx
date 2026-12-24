"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

let cartCount = 0;

function CopyCard({
  id,
  title,
  primary,
  onAdd,
}: {
  id: "card" | "mini";
  title: string;
  primary?: boolean;
  onAdd: (next: number) => void;
}) {
  // 모듈 변수를 이 컴포넌트의 state에 복사한다. 처음 렌더할 때만 읽는다.
  const [count, setCount] = useState(cartCount);

  return (
    <div className="rounded-lg border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-medium">{title}</p>
      <p className="my-2 font-mono text-2xl font-semibold tabular-nums" data-stat={`copy-${id}`}>
        {count}
      </p>
      <DemoButton
        variant={primary ? "primary" : "outline"}
        data-action={`copy-add-${id}`}
        onClick={() => {
          cartCount += 1;
          // 자기 state만 바꾼다. 다른 카드는 알 방법이 없다.
          setCount(cartCount);
          onAdd(cartCount);
        }}
      >
        담기
      </DemoButton>
    </div>
  );
}

export function CopyDemo() {
  const [view, setView] = useState(() => ({ variable: cartCount, card: cartCount, mini: cartCount, touched: false }));
  const [version, setVersion] = useState(0);
  const differs = view.card !== view.mini;

  return (
    <LiveDemo
      title="컴포넌트마다 useState에 복사하는 경우"
      task="상품 카드의 담기를 두 번 누른 뒤, 미니 장바구니의 담기를 한 번 누르세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="copy-reset"
          onClick={() => {
            cartCount = 0;
            setView({ variable: 0, card: 0, mini: 0, touched: false });
            setVersion((n) => n + 1);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div key={version} className="grid grid-cols-2 gap-3">
        <CopyCard
          id="card"
          title="상품 카드"
          primary
          onAdd={(next) => setView((v) => ({ ...v, variable: next, card: next, touched: true }))}
        />
        <CopyCard
          id="mini"
          title="미니 장바구니"
          onAdd={(next) => setView((v) => ({ ...v, variable: next, mini: next, touched: true }))}
        />
      </div>
      <DemoResult className="min-h-20">
        {!view.touched ? (
          "담기를 누르면 변수와 두 카드의 값이 여기에 적힙니다."
        ) : (
          <>
            변수 값: <strong>{view.variable}</strong> · 상품 카드: <strong>{view.card}</strong> · 미니 장바구니:{" "}
            <strong>{view.mini}</strong>{" "}
            <span className={`rounded px-1 ${DEMO_TONE[differs ? "bad" : "neutral"].pill}`}>
              {differs ? "두 카드의 값이 다름" : "지금은 두 카드의 값이 같음"}
            </span>
          </>
        )}
      </DemoResult>
    </LiveDemo>
  );
}
