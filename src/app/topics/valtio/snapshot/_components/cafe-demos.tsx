"use client";

import { useState } from "react";
import { proxy, useSnapshot } from "valtio";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderCard,
  RenderResetButton,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

type Drink = "americano" | "latte";

const DRINK_NAME: Record<Drink, string> = { americano: "아메리카노", latte: "라떼" };

// 두 데모가 서로의 값을 바꾸지 않게 proxy를 따로 만든다
const directState = proxy({ americano: 0, latte: 0 });
const snapState = proxy({ americano: 0, latte: 0 });

const directLog = createRenderLog<Drink>(["americano", "latte"], "direct");
const snapLog = createRenderLog<Drink | "receipt">(["americano", "latte", "receipt"], "snap");

function DrinkCard<Id extends Drink | "receipt">({
  log,
  drink,
  count,
  primary,
  onAdd,
}: {
  log: RenderLog<Id>;
  drink: Id & Drink;
  count: number;
  primary?: boolean;
  onAdd: () => void;
}) {
  return (
    <RenderCard log={log} id={drink} title={DRINK_NAME[drink]} value={`${count}잔`}>
      <DemoButton variant={primary ? "primary" : "outline"} data-action={`${log.name}-add-${drink}`} onClick={onAdd}>
        +1
      </DemoButton>
    </RenderCard>
  );
}

// ── 문제: proxy를 렌더에서 직접 읽는다 ──

function DirectCard({ drink }: { drink: Drink }) {
  // 구독이 없어서 proxy가 바뀌어도 이 컴포넌트는 알 수 없다
  const count = directState[drink];
  useRenderCount(directLog, drink, String(count));
  return (
    <DrinkCard
      log={directLog}
      drink={drink}
      count={count}
      primary={drink === "americano"}
      onAdd={() => {
        ++directState[drink];
        directLog.mark(`proxy의 ${DRINK_NAME[drink]} 값을 ${directState[drink]}(으)로 바꿨습니다`);
      }}
    />
  );
}

export function DirectReadDemo() {
  // 값이 바뀌면 이 컴포넌트와 카드가 다시 렌더된다
  const [, setTick] = useState(0);
  return (
    <LiveDemo
      title="proxy를 렌더에서 직접 읽는 경우"
      task="아메리카노의 +1을 누르고, 카드의 잔 수가 바뀌는지 보세요."
      action={<RenderResetButton log={directLog} />}
    >
      <div className="grid grid-cols-2 gap-3">
        <DirectCard drink="americano" />
        <DirectCard drink="latte" />
      </div>
      <DemoButton
        data-action="direct-rerender"
        onClick={() => {
          directLog.mark("부모를 다시 렌더했습니다");
          setTick((n) => n + 1);
        }}
      >
        부모 다시 렌더
      </DemoButton>
      <RenderResult log={directLog} idle="+1을 누르면 결과가 여기에 나옵니다.">
        {(summary) => (
          <>
            <span className="font-semibold">{summary.label}.</span> 렌더된 카드는 {summary.rendered.length}개입니다.
          </>
        )}
      </RenderResult>
    </LiveDemo>
  );
}

// ── 해결: useSnapshot으로 읽는다 ──

function SnapshotCard({ drink }: { drink: Drink }) {
  const snap = useSnapshot(snapState);
  // 이 카드는 snap[drink] 하나만 읽는다
  const count = snap[drink];
  useRenderCount(snapLog, drink, String(count));
  return (
    <DrinkCard
      log={snapLog}
      drink={drink}
      count={count}
      onAdd={() => {
        snapLog.mark(`${DRINK_NAME[drink]}를 1잔 늘렸습니다`);
        ++snapState[drink];
      }}
    />
  );
}

function Receipt() {
  const [showLatte, setShowLatte] = useState(false);
  const snap = useSnapshot(snapState);
  // showLatte가 false면 snap.latte를 읽지 않는다
  const text = showLatte ? `아메리카노 ${snap.americano} · 라떼 ${snap.latte}` : `아메리카노 ${snap.americano}`;
  useRenderCount(snapLog, "receipt", text);
  return (
    <RenderCard log={snapLog} id="receipt" title="영수증" value={<span className="font-sans text-base">{text}</span>}>
      <DemoButton
        data-action="snap-toggle-latte"
        aria-pressed={showLatte}
        onClick={() => {
          snapLog.mark(showLatte ? "영수증에서 라떼를 숨겼습니다" : "영수증에 라떼를 표시했습니다");
          setShowLatte(!showLatte);
        }}
      >
        {showLatte ? "라떼 숨기기" : "라떼 표시"}
      </DemoButton>
    </RenderCard>
  );
}

export function SnapshotDemo() {
  return (
    <LiveDemo
      title="useSnapshot으로 읽는 경우"
      task="라떼의 +1을 누른 뒤 영수증의 ‘라떼 표시’를 켜고 다시 눌러, 영수증이 렌더되는지 비교해 보세요."
      action={<RenderResetButton log={snapLog} />}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SnapshotCard drink="americano" />
        <SnapshotCard drink="latte" />
        <Receipt />
      </div>
      <RenderResult log={snapLog} idle="+1을 누르면 렌더된 카드가 여기에 나옵니다.">
        {(summary) => (
          <>
            <span className="font-semibold">{summary.label}.</span> 렌더된 카드:{" "}
            {summary.rendered.map((id) => (id === "receipt" ? "영수증" : DRINK_NAME[id])).join(", ") || "없음"}
          </>
        )}
      </RenderResult>
    </LiveDemo>
  );
}
