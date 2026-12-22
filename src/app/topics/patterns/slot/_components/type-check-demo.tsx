"use client";

import { memo, useRef, useState, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { BadTypeCheckCard, CardFooter, CardHeader } from "./card-bad";
import { SlotCard } from "./card-good";
import { METRIC } from "./metrics";
import { useDomCount } from "./use-dom-count";

// 헤더를 memo로 감싼 컴포넌트. 요소의 type이 CardHeader가 아니라 memo 객체가 된다.
const MemoHeader = memo(function MemoHeader({ children }: { children: ReactNode }) {
  return <strong>{children}</strong>;
});

function Result({ variant, label, wrapped, children }: { variant: string; label: string; wrapped: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const count = useDomCount(ref, "[data-slot=header]");

  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{label}</p>
      <div ref={ref} data-variant={variant}>
        {children}
      </div>
      <DemoResult className="min-h-[5.5rem]">
        {!wrapped ? (
          <p>헤더가 헤더 자리에 그려졌습니다. 위의 &quot;헤더를 memo로 감싸기&quot;를 켜면 어떻게 되는지 보세요.</p>
        ) : count === 0 ? (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>헤더 자리가 사라짐</span>
            memo로 감쌌더니 헤더가 헤더 자리가 아닌 본문에 섞여 나옵니다.
          </p>
        ) : (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>그대로</span>
            memo로 감싸도 헤더가 prop 이름이 정한 자리에 그려집니다.
          </p>
        )}
      </DemoResult>
      <dl>
        <dt className="text-xs text-neutral-600 dark:text-neutral-400">
          <Term description={METRIC.headerSlot.description}>헤더 슬롯 렌더</Term>
        </dt>
        <dd
          data-stat={`${variant}-header`}
          className={`font-mono text-base font-semibold tabular-nums ${count === 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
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
    <LiveDemo
      title="헤더를 memo로 감싸면"
      task={
        <>
          <strong>헤더를 memo로 감싸기</strong>를 켜 보세요. 성능을 위한 변경인데 카드의 헤더 자리가 유지되는지 각 카드 아래에서
          확인하세요.
        </>
      }
    >
      <div>
        <DemoButton
          variant={wrapped ? "outline" : "primary"}
          data-action="wrap-header"
          aria-pressed={wrapped}
          onClick={() => setWrapped((value) => !value)}
          className={wrapped ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
        >
          헤더를 memo로 감싸기 {wrapped ? "(켬)" : "(끔)"}
        </DemoButton>
      </div>
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {variants.includes("bad") && (
          <Result variant="bad-type" label="자식의 type을 검사" wrapped={wrapped}>
            <BadTypeCheckCard>
              <Header>주문 요약</Header>
              <p>상품 3개 · 합계 42,000원</p>
              <CardFooter>결제 전</CardFooter>
            </BadTypeCheckCard>
          </Result>
        )}
        {variants.includes("good") && (
          <Result variant="good-slot" label="이름 있는 슬롯 props" wrapped={wrapped}>
            <SlotCard header={<Header>주문 요약</Header>} footer={<CardFooter>결제 전</CardFooter>}>
              <p>상품 3개 · 합계 42,000원</p>
            </SlotCard>
          </Result>
        )}
      </div>
    </LiveDemo>
  );
}
