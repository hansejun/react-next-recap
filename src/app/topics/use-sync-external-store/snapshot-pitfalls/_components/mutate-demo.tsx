"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createListStore } from "./stores";

const badStore = createListStore(true);
const goodStore = createListStore(false);

const btn =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

function List({ variant }: { variant: "bad" | "good" }) {
  const store = variant === "bad" ? badStore : goodStore;
  // 서버 프리렌더에도 쓰이므로 getServerSnapshot을 함께 준다
  const items = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return (
    <div className="space-y-1">
      <p className="text-xs text-neutral-500">
        화면에 반영된 항목 수:{" "}
        <span data-stat={`shown-${variant}`} className="font-mono tabular-nums text-foreground">{items.length}</span>
      </p>
      <p className="min-h-5 font-mono text-xs">{items.join(", ")}</p>
    </div>
  );
}

function Stats({ variant }: { variant: "bad" | "good" }) {
  const [length, setLength] = useState(0);
  const store = variant === "bad" ? badStore : goodStore;
  useEffect(() => {
    const id = setInterval(() => setLength(store.getLength()), 100);
    return () => clearInterval(id);
  }, [store]);
  return (
    <p className="text-xs text-neutral-500">
      스토어 안의 항목 수: <span data-stat={`store-${variant}`} className="font-mono tabular-nums text-foreground">{length}</span>
    </p>
  );
}

function Column({ variant }: { variant: "bad" | "good" }) {
  const store = variant === "bad" ? badStore : goodStore;
  return (
    <div className="space-y-3 rounded border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-xs font-medium">{variant === "bad" ? "push 후 알림 (같은 참조)" : "새 배열로 교체"}</p>
      <button type="button" className={btn} data-action={`add-${variant}`} onClick={() => store.add()}>
        추가
      </button>
      <List variant={variant} />
      <Stats variant={variant} />
    </div>
  );
}

export function MutateDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Column variant="bad" />
      <Column variant="good" />
    </div>
  );
}
