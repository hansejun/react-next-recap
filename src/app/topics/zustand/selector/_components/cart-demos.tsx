"use client";

import { useState } from "react";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResult, useRenderCount } from "@/components/render-count";

type Cart = { apple: number; pear: number; memo: string };
type SetCart = (partial: Partial<Cart> | ((state: Cart) => Partial<Cart>)) => void;

const INITIAL: Cart = { apple: 2, pear: 2, memo: "문 앞" };

// 데모끼리 값이 섞이지 않게 스토어를 따로 만든다
const useWholeCart = create<Cart>()(() => INITIAL);
const usePickCart = create<Cart>()(() => INITIAL);
const useShallowCart = create<Cart>()(() => INITIAL);
const useBrokenCart = create<Cart>()(() => INITIAL);

type CardId = "apple" | "pear" | "total" | "memo";
const wholeLog = createRenderLog<CardId>(["apple", "pear", "total", "memo"], "whole");
const pickLog = createRenderLog<CardId>(["apple", "pear", "total", "memo"], "pick");
const shallowLog = createRenderLog<"fruit" | "memo">(["fruit", "memo"], "shallow");

type Log = { name?: string; mark: (label: string) => void };

function Controls({ log, setCart }: { log: Log; setCart: SetCart }) {
  const run = (label: string, partial: (state: Cart) => Partial<Cart>) => {
    log.mark(label);
    setCart(partial);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <DemoButton
        variant="primary"
        data-action={`${log.name}-memo`}
        onClick={() => run("배송 메모 바꾸기", (s) => ({ memo: s.memo === "문 앞" ? "경비실" : "문 앞" }))}
      >
        배송 메모 바꾸기
      </DemoButton>
      <DemoButton data-action={`${log.name}-add`} onClick={() => run("사과 1개 더 담기", (s) => ({ apple: s.apple + 1 }))}>
        사과 +1
      </DemoButton>
      <DemoButton
        data-action={`${log.name}-swap`}
        onClick={() =>
          run("사과와 배의 비율 바꾸기", (s) =>
            s.pear > 0 ? { apple: s.apple + 1, pear: s.pear - 1 } : { apple: s.apple - 1, pear: s.pear + 1 },
          )
        }
      >
        배 1개를 사과로
      </DemoButton>
    </div>
  );
}

function Reset({ log, setCart }: { log: typeof wholeLog | typeof shallowLog; setCart: SetCart }) {
  return (
    <DemoButton
      variant="quiet"
      data-action={`${log.name}-reset`}
      aria-label="장바구니와 렌더 횟수 초기화"
      onClick={() => {
        setCart(INITIAL);
        log.reset();
      }}
    >
      초기화
    </DemoButton>
  );
}

/* 1. selector 없이 전체 상태를 읽는다 */
function WholeApple() {
  const { apple } = useWholeCart();
  useRenderCount(wholeLog, "apple", String(apple));
  return <RenderCard log={wholeLog} id="apple" title="사과" value={apple} />;
}
function WholePear() {
  const { pear } = useWholeCart();
  useRenderCount(wholeLog, "pear", String(pear));
  return <RenderCard log={wholeLog} id="pear" title="배" value={pear} />;
}
function WholeTotal() {
  const { apple, pear } = useWholeCart();
  useRenderCount(wholeLog, "total", String(apple + pear));
  return <RenderCard log={wholeLog} id="total" title="총 수량" value={apple + pear} />;
}
function WholeMemo() {
  const { memo } = useWholeCart();
  useRenderCount(wholeLog, "memo", memo);
  return <RenderCard log={wholeLog} id="memo" title="배송 메모" value={memo} />;
}

export function WholeStoreDemo() {
  return (
    <LiveDemo
      title="selector 없이 읽는 카드"
      task="'배송 메모 바꾸기'를 누르고 과일 카드의 렌더 표시를 보세요."
      action={<Reset log={wholeLog} setCart={useWholeCart.setState} />}
    >
      <Controls log={wholeLog} setCart={useWholeCart.setState} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <WholeApple />
        <WholePear />
        <WholeTotal />
        <WholeMemo />
      </div>
      <RenderResult log={wholeLog} idle="버튼을 누르면 다시 렌더된 카드 수가 나옵니다." />
    </LiveDemo>
  );
}

/* 2. selector로 값을 하나씩 고른다 */
function PickApple() {
  const apple = usePickCart((state) => state.apple);
  useRenderCount(pickLog, "apple", String(apple));
  return <RenderCard log={pickLog} id="apple" title="사과" value={apple} />;
}
function PickPear() {
  const pear = usePickCart((state) => state.pear);
  useRenderCount(pickLog, "pear", String(pear));
  return <RenderCard log={pickLog} id="pear" title="배" value={pear} />;
}
function PickTotal() {
  // 합계를 selector 안에서 계산하므로 합이 달라질 때만 렌더된다
  const total = usePickCart((state) => state.apple + state.pear);
  useRenderCount(pickLog, "total", String(total));
  return <RenderCard log={pickLog} id="total" title="총 수량" value={total} />;
}
function PickMemo() {
  const memo = usePickCart((state) => state.memo);
  useRenderCount(pickLog, "memo", memo);
  return <RenderCard log={pickLog} id="memo" title="배송 메모" value={memo} />;
}

export function PickDemo() {
  return (
    <LiveDemo
      title="selector로 하나씩 고르는 카드"
      task="'배송 메모 바꾸기'를 누른 뒤 '배 1개를 사과로'를 눌러 총 수량 카드를 보세요."
      action={<Reset log={pickLog} setCart={usePickCart.setState} />}
    >
      <Controls log={pickLog} setCart={usePickCart.setState} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <PickApple />
        <PickPear />
        <PickTotal />
        <PickMemo />
      </div>
      <RenderResult log={pickLog} idle="버튼을 누르면 다시 렌더된 카드 수가 나옵니다." />
    </LiveDemo>
  );
}

/* 3. 호출마다 새 객체를 만드는 selector. 마운트하는 순간 오류가 난다 */
function BrokenSummary() {
  const { apple, pear } = useBrokenCart((state) => ({ apple: state.apple, pear: state.pear }));
  return (
    <p>
      사과 {apple}개, 배 {pear}개
    </p>
  );
}

function BrokenFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="space-y-3 rounded-md border border-rose-600 bg-rose-50 p-3 text-sm dark:border-rose-500 dark:bg-rose-950/40">
      <p className="font-semibold">카드를 렌더하다 오류가 났습니다.</p>
      <p className="font-mono text-xs leading-5 break-words" data-stat="broken-error">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <DemoButton data-action="broken-retry" onClick={resetErrorBoundary}>
        다시 시도
      </DemoButton>
    </div>
  );
}

export function NewObjectDemo() {
  // 글을 열 때 오류가 나지 않도록 버튼을 눌러야 카드를 마운트한다
  const [open, setOpen] = useState(false);
  return (
    <LiveDemo title="새 객체를 반환하는 selector" task="버튼을 눌러 요약 카드를 열어 보세요.">
      <DemoButton variant="primary" data-action="broken-open" disabled={open} onClick={() => setOpen(true)}>
        요약 카드 열기
      </DemoButton>
      {open && (
        <ErrorBoundary FallbackComponent={BrokenFallback} onReset={() => setOpen(false)}>
          <BrokenSummary />
        </ErrorBoundary>
      )}
      <DemoResult>
        {open
          ? "요약 카드 대신 오류가 보입니다. '다시 시도'를 누르면 처음 상태로 돌아갑니다."
          : "요약 카드에는 사과와 배의 수량이 나와야 합니다."}
      </DemoResult>
    </LiveDemo>
  );
}

/* 4. useShallow: 객체의 속성이 같으면 이전 객체를 다시 쓴다 */
function ShallowSummary() {
  const { apple, pear } = useShallowCart(useShallow((state) => ({ apple: state.apple, pear: state.pear })));
  useRenderCount(shallowLog, "fruit", `${apple}/${pear}`);
  return <RenderCard log={shallowLog} id="fruit" title="과일 요약 (사과 / 배)" value={`${apple} / ${pear}`} />;
}
function ShallowMemo() {
  const memo = useShallowCart((state) => state.memo);
  useRenderCount(shallowLog, "memo", memo);
  return <RenderCard log={shallowLog} id="memo" title="배송 메모" value={memo} />;
}

export function ShallowDemo() {
  return (
    <LiveDemo
      title="useShallow로 감싼 selector"
      task="'배송 메모 바꾸기'를 누르고 과일 요약 카드의 렌더 표시를 보세요."
      action={<Reset log={shallowLog} setCart={useShallowCart.setState} />}
    >
      <Controls log={shallowLog} setCart={useShallowCart.setState} />
      <div className="grid gap-3 sm:grid-cols-2">
        <ShallowSummary />
        <ShallowMemo />
      </div>
      <RenderResult log={shallowLog} idle="버튼을 누르면 다시 렌더된 카드 수가 나옵니다." />
    </LiveDemo>
  );
}
