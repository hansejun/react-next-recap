"use client";

import { memo, useRef, useState, type ReactNode } from "react";
import { Term } from "@/components/term";
import { BadTypeCheckCard, CardFooter, CardHeader } from "./card-bad";
import { SlotCard } from "./card-good";
import { METRIC } from "./metrics";
import { useDomCount } from "./use-dom-count";

// 헤더를 memo로 감싼 컴포넌트. 요소의 type이 CardHeader가 아니라 memo 객체가 된다.
const MemoHeader = memo(function MemoHeader({ children }: { children: ReactNode }) {
  return <strong>{children}</strong>;
});

function Result({ variant, label, children }: { variant: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const count = useDomCount(ref, "[data-slot=header]");

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{label}</p>
      <div ref={ref} data-variant={variant}>
        {children}
      </div>
      <dl className="border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <dt className="text-xs text-neutral-500">
          <Term description={METRIC.headerSlot.description}>헤더 슬롯 렌더</Term>
        </dt>
        <dd
          data-stat={`${variant}-header`}
          className={`font-mono tabular-nums ${count === 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
        >
          {count}
        </dd>
      </dl>
    </div>
  );
}

/** 헤더를 memo로 감쌌을 때 자식 타입 검사 방식과 슬롯 props 방식이 어떻게 달라지는지 비교한다 */
export function TypeCheckDemo({ variants }: { variants: ("bad" | "good")[] }) {
  const [wrapped, setWrapped] = useState(false);
  const Header = wrapped ? MemoHeader : CardHeader;

  return (
    <div className="space-y-3">
      <button
        type="button"
        data-action="wrap-header"
        aria-pressed={wrapped}
        onClick={() => setWrapped((value) => !value)}
        className={`rounded border px-2 py-1 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-900 ${
          wrapped ? "border-foreground" : "border-neutral-300 dark:border-neutral-700"
        }`}
      >
        헤더를 memo로 감싸기 {wrapped ? "(켬)" : "(끔)"}
      </button>
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {variants.includes("bad") && (
          <Result variant="bad-type" label="자식의 type을 검사">
            <BadTypeCheckCard>
              <Header>주문 요약</Header>
              <p>상품 3개 · 합계 42,000원</p>
              <CardFooter>결제 전</CardFooter>
            </BadTypeCheckCard>
          </Result>
        )}
        {variants.includes("good") && (
          <Result variant="good-slot" label="이름 있는 슬롯 props">
            <SlotCard header={<Header>주문 요약</Header>} footer={<CardFooter>결제 전</CardFooter>}>
              <p>상품 3개 · 합계 42,000원</p>
            </SlotCard>
          </Result>
        )}
      </div>
    </div>
  );
}
