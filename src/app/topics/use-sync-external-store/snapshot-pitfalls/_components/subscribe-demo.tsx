"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { counters, createTickStore } from "./stores";

const badStore = createTickStore();
const goodStore = createTickStore();

const btn =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

// 컴포넌트 밖에 선언: 렌더가 반복돼도 같은 함수
function subscribeGood(listener: () => void) {
  counters.subscribes.good += 1;
  return goodStore.subscribe(listener);
}

function BadChild() {
  // 렌더마다 새 함수 → subscribe가 effect 의존성이라 매 렌더 재구독
  const subscribe = (listener: () => void) => {
    counters.subscribes.bad += 1;
    return badStore.subscribe(listener);
  };
  const value = useSyncExternalStore(subscribe, badStore.getSnapshot, badStore.getSnapshot);
  return <p className="font-mono text-sm">store 값 = {value}</p>;
}

function GoodChild() {
  const value = useSyncExternalStore(subscribeGood, goodStore.getSnapshot, goodStore.getSnapshot);
  return <p className="font-mono text-sm">store 값 = {value}</p>;
}

function Stats({ variant }: { variant: "bad" | "good" }) {
  const [calls, setCalls] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCalls(counters.subscribes[variant]), 100);
    return () => clearInterval(id);
  }, [variant]);
  return (
    <p className="text-xs text-neutral-500">
      subscribe 호출 수: <span data-stat={`subs-${variant}`} className="font-mono tabular-nums text-foreground">{calls}</span>
    </p>
  );
}

function Column({ variant }: { variant: "bad" | "good" }) {
  // 부모가 자주 다시 렌더되는 상황을 흉내 낸다 (자식은 memo 없음)
  const [parentRenders, setParentRenders] = useState(0);
  const store = variant === "bad" ? badStore : goodStore;
  return (
    <div className="space-y-3 rounded border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-xs font-medium">{variant === "bad" ? "인라인 subscribe" : "컴포넌트 밖 subscribe"}</p>
      {variant === "bad" ? <BadChild /> : <GoodChild />}
      <div className="flex gap-2">
        <button type="button" className={btn} data-action={`rerender-${variant}`} onClick={() => setParentRenders((n) => n + 1)}>
          부모 리렌더 ({parentRenders})
        </button>
        <button type="button" className={btn} onClick={() => store.bump()}>
          store +1
        </button>
      </div>
      <Stats variant={variant} />
    </div>
  );
}

export function SubscribeDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Column variant="bad" />
      <Column variant="good" />
    </div>
  );
}
