"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { BAD_TEXT, GOOD_TEXT, NUM, PairCard, usePolled } from "./pair-card";
import { countRender, counters, createCountStore, memoLast, RENDER_LIMIT } from "./stores";

const badStore = createCountStore();
const goodStore = createCountStore();

function BadCounter() {
  countRender("bad");
  // 안전장치: 렌더가 한도를 넘으면 에러를 던져 에러 경계가 루프를 끊는다
  if (counters.renders.bad > RENDER_LIMIT) {
    throw new Error(`가드 작동: ${RENDER_LIMIT}회 넘게 렌더되어 중단했습니다`);
  }
  // 매번 새 객체를 반환한다
  const state = useSyncExternalStore(badStore.subscribe, () => ({ ...badStore.getState() }));
  return <p className="font-mono text-sm">count = {state.count}</p>;
}

// 파생값 캐시: 입력(state) 참조가 같으면 같은 출력 객체를 돌려준다
const getDoubled = memoLast(goodStore.getState, (state) => ({ double: state.count * 2 }));

function GoodCounter() {
  countRender("good");
  const state = useSyncExternalStore(goodStore.subscribe, goodStore.getState);
  const derived = useSyncExternalStore(goodStore.subscribe, getDoubled);
  return (
    <div className="space-y-2">
      <p className="font-mono text-sm">
        count = {state.count}, double = {derived.double}
      </p>
      <DemoButton data-action="inc-good" onClick={() => goodStore.increment()}>
        +1
      </DemoButton>
    </div>
  );
}

const readRenders = (variant: "bad" | "good") => () => counters.renders[variant];
const readBad = readRenders("bad");
const readGood = readRenders("good");

function verdictOf(variant: "bad" | "good", renders: number): { tone: DemoTone; verdict: string } {
  if (renders === 0) return { tone: "neutral", verdict: "실행 전" };
  if (variant === "bad") {
    // 정상이라면 1~2회로 끝난다. 그보다 많으면 React나 가드가 루프를 끊은 것이다.
    return renders > 2
      ? { tone: "bad", verdict: "렌더가 멈추지 않아 중단됨" }
      : { tone: "good", verdict: "렌더 1~2회로 안정됨" };
  }
  return { tone: "good", verdict: "렌더 1~2회로 안정됨" };
}

/** 렌더 횟수를 폴링하는 카드. 측정 대상(Counter)은 children으로 받아 다시 렌더하지 않는다. */
function Card({ variant, title, children }: { variant: "bad" | "good"; title: string; children: ReactNode }) {
  const renders = usePolled(variant === "bad" ? readBad : readGood);
  const { tone, verdict } = verdictOf(variant, renders);
  return (
    <PairCard title={title} tone={tone} verdict={verdict}>
      {children}
      <p className="mt-auto text-sm text-neutral-600 dark:text-neutral-400">
        렌더 횟수{" "}
        <span data-stat={`renders-${variant}`} className="font-mono text-lg font-semibold text-foreground tabular-nums">
          {renders}
        </span>
        회
      </p>
    </PairCard>
  );
}

function Column({ variant }: { variant: "bad" | "good" }) {
  const [runId, setRunId] = useState(0); // 0이면 마운트 전

  function run() {
    counters.renders[variant] = 0;
    setRunId((id) => id + 1);
  }

  return (
    <Card variant={variant} title={variant === "bad" ? "나쁜 getSnapshot: 매번 새 객체" : "좋은 getSnapshot: 캐시된 참조"}>
      <div>
        <DemoButton variant={variant === "bad" ? "primary" : "outline"} data-action={`run-${variant}`} onClick={run}>
          실행
        </DemoButton>
      </div>
      {/* 에러 문구가 길어져도 카드 높이가 변하지 않도록 높이를 고정하고 넘치면 안에서 스크롤한다 */}
      <div className="h-36 overflow-y-auto">
        {runId > 0 && (
          <ErrorBoundary
            key={runId}
            fallbackRender={({ error }) => (
              <p role="alert" className="rounded bg-rose-50 p-2 text-xs leading-5 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                {error instanceof Error ? error.message : String(error)}
              </p>
            )}
          >
            {variant === "bad" ? <BadCounter /> : <GoodCounter />}
          </ErrorBoundary>
        )}
      </div>
    </Card>
  );
}

function Result() {
  const bad = usePolled(readBad);
  const good = usePolled(readGood);
  return (
    <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
      {bad === 0 && good === 0 ? (
        <span className="text-neutral-600 dark:text-neutral-400">
          위의 &quot;실행&quot;을 눌러 보세요. 같은 값을 읽는 두 방식의 렌더 횟수를 비교해 줍니다.
        </span>
      ) : (
        <>
          <span className="whitespace-nowrap">
            나쁜 getSnapshot 렌더<span className={`${NUM} ${bad > 2 ? BAD_TEXT : ""}`}>{bad}</span>회
          </span>
          {" · "}
          <span className="whitespace-nowrap">
            좋은 getSnapshot 렌더<span className={`${NUM} ${good > 0 ? GOOD_TEXT : ""}`}>{good}</span>회
          </span>
        </>
      )}
    </DemoResult>
  );
}

export function LoopDemo() {
  return (
    <LiveDemo
      title="getSnapshot이 새 객체를 돌려주면"
      task="나쁜 쪽 '실행'을 먼저 눌러 보세요. 값은 그대로인데 렌더가 끝없이 반복됩니다. 이어서 좋은 쪽을 눌러 비교해 보세요."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Column variant="bad" />
        <Column variant="good" />
      </div>
      <Result />
    </LiveDemo>
  );
}
