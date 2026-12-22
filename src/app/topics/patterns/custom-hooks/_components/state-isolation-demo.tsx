"use client";

import { useState, useSyncExternalStore } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

/** 로직(증가 함수)만 재사용한다. state는 호출마다 따로 생긴다. */
function useCount() {
  const [count, setCount] = useState(0);
  return { count, increase: () => setCount((n) => n + 1) };
}

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

/** 공유되는 값: 브라우저의 온라인 상태를 구독한다 */
function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}

function Counter({ name, onPress }: { name: string; onPress: () => void }) {
  const { count, increase } = useCount();
  const online = useOnlineStatus();
  return (
    <div className="space-y-2 rounded-md border border-neutral-300 p-3 text-sm dark:border-neutral-700">
      <p className="font-mono text-sm font-semibold">{name}</p>
      <DemoButton
        variant="primary"
        onClick={() => {
          increase();
          onPress();
        }}
      >
        useCount() 증가
      </DemoButton>
      <p>
        count = <span className="font-mono font-semibold">{count}</span>
        <span className="ml-2 text-xs text-neutral-600 dark:text-neutral-400">이 컴포넌트만의 값</span>
      </p>
      <p>
        useOnlineStatus() = <span className="font-mono font-semibold">{String(online)}</span>
        <span className="ml-2 text-xs text-neutral-600 dark:text-neutral-400">두 컴포넌트가 같은 값</span>
      </p>
    </div>
  );
}

/** 같은 훅을 쓰는 두 컴포넌트: useCount는 따로 세고, useOnlineStatus는 같은 값을 본다 */
export function StateIsolationDemo() {
  const [last, setLast] = useState<"A" | "B" | null>(null);
  return (
    <LiveDemo
      title="같은 훅을 쓰는 두 컴포넌트"
      task={
        <>
          <code>&lt;CounterA /&gt;</code>의 증가 버튼을 누르고, <code>&lt;CounterB /&gt;</code>의 count가 따라 올라가는지
          보세요.
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Counter name="<CounterA />" onPress={() => setLast("A")} />
        <Counter name="<CounterB />" onPress={() => setLast("B")} />
      </div>
      <DemoResult className="min-h-[6.5rem]">
        {last === null ? (
          <p>증가 버튼을 누르면 어느 count가 올라가는지 여기에 알려 줍니다.</p>
        ) : (
          <p>
            <code>&lt;Counter{last} /&gt;</code>의 count만 올라갔고 {last === "A" ? "B" : "A"}는 그대로입니다. 훅을 호출할 때마다{" "}
            <code>useState</code>가 새로 만들어져 값이 따로 있기 때문입니다. 반대로 <code>useOnlineStatus()</code>는 브라우저 하나의
            값을 읽으므로 두 곳이 항상 같습니다.
          </p>
        )}
      </DemoResult>
    </LiveDemo>
  );
}
