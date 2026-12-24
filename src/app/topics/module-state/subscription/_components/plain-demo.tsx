"use client";

import { memo, useCallback, useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

// 컴포넌트 밖의 모듈 변수. React는 이 값이 바뀌는 것을 알지 못한다.
let cartCount = 0;

// memo로 감쌌고 props가 그대로면 React는 이 카드를 다시 렌더하지 않는다
const PlainCard = memo(function PlainCard({ onAdd }: { redraw: number; onAdd: (variable: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm">
        화면의 담은 수량{" "}
        <span className="font-mono text-2xl font-semibold tabular-nums" data-stat="plain-screen">
          {cartCount}
        </span>
      </p>
      <DemoButton
        variant="primary"
        data-action="plain-add"
        onClick={() => {
          cartCount += 1;
          onAdd(cartCount);
        }}
      >
        담기
      </DemoButton>
    </div>
  );
});

export function PlainDemo() {
  const [variable, setVariable] = useState<number | null>(null);
  const [redraw, setRedraw] = useState(0);
  const [redrawn, setRedrawn] = useState(false);
  // 참조를 고정해야 이 컴포넌트가 다시 렌더돼도 memo인 카드는 건너뛴다
  const report = useCallback((next: number) => {
    setVariable(next);
    setRedrawn(false);
  }, []);

  return (
    <LiveDemo
      title="모듈 변수만 바꾸는 경우"
      task="담기를 몇 번 누르고, 화면의 수량과 아래에 적히는 변수 값을 비교하세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="plain-reset"
          onClick={() => {
            cartCount = 0;
            setVariable(null);
            setRedrawn(false);
            setRedraw((n) => n + 1);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <PlainCard redraw={redraw} onAdd={report} />
      <DemoButton
        data-action="plain-redraw"
        onClick={() => {
          setRedraw((n) => n + 1);
          setRedrawn(true);
        }}
      >
        카드 다시 렌더
      </DemoButton>
      <DemoResult>
        {variable === null ? (
          "담기를 누르면 변수 값이 여기에 적힙니다."
        ) : redrawn ? (
          <>
            카드를 다시 렌더하자 화면의 수량도 변수 값과 같아졌습니다. 변수 값:{" "}
            <strong data-stat="plain-variable">{variable}</strong>
          </>
        ) : (
          <>
            변수 <code>cartCount</code>의 값: <strong data-stat="plain-variable">{variable}</strong>. 카드의 숫자는 마지막으로
            렌더한 때의 값입니다.
          </>
        )}
      </DemoResult>
    </LiveDemo>
  );
}
