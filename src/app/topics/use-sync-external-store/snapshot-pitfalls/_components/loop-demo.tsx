"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { countRender, counters, createCountStore, memoLast, RENDER_LIMIT } from "./stores";

const badStore = createCountStore();
const goodStore = createCountStore();

const btn =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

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
      <button type="button" className={btn} onClick={() => goodStore.increment()}>
        +1
      </button>
    </div>
  );
}

function Stats({ variant }: { variant: "bad" | "good" }) {
  const [renders, setRenders] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setRenders(counters.renders[variant]), 100);
    return () => clearInterval(id);
  }, [variant]);
  return (
    <p className="text-xs text-neutral-500">
      렌더 횟수: <span data-stat={`renders-${variant}`} className="font-mono tabular-nums text-foreground">{renders}</span>
    </p>
  );
}

function Column({ variant }: { variant: "bad" | "good" }) {
  const [runId, setRunId] = useState(0); // 0이면 마운트 전

  function run() {
    counters.renders[variant] = 0;
    setRunId((id) => id + 1);
  }

  return (
    <div className="space-y-3 rounded border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-xs font-medium">{variant === "bad" ? "나쁜 getSnapshot: 매번 새 객체" : "좋은 getSnapshot: 캐시된 참조"}</p>
      <button type="button" className={btn} data-action={`run-${variant}`} onClick={run}>
        실행
      </button>
      {runId > 0 && (
        <ErrorBoundary
          key={runId}
          fallbackRender={({ error }) => (
            <p role="alert" className="rounded bg-rose-50 p-2 text-xs text-rose-700 dark:bg-rose-950 dark:text-rose-300">
              {error instanceof Error ? error.message : String(error)}
            </p>
          )}
        >
          {variant === "bad" ? <BadCounter /> : <GoodCounter />}
        </ErrorBoundary>
      )}
      <Stats variant={variant} />
    </div>
  );
}

export function LoopDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Column variant="bad" />
      <Column variant="good" />
    </div>
  );
}
