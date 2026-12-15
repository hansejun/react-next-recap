"use client";

import { useState, useSyncExternalStore } from "react";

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

function Counter({ name }: { name: string }) {
  const { count, increase } = useCount();
  const online = useOnlineStatus();
  return (
    <div className="space-y-1 rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{name}</p>
      <button
        type="button"
        onClick={increase}
        className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        useCount() 증가
      </button>
      <p>
        count = <span className="font-mono">{count}</span>
      </p>
      <p>
        useOnlineStatus() = <span className="font-mono">{String(online)}</span>
      </p>
    </div>
  );
}

/** 같은 훅을 쓰는 두 컴포넌트: useCount는 따로 세고, useOnlineStatus는 같은 값을 본다 */
export function StateIsolationDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Counter name="<CounterA />" />
      <Counter name="<CounterB />" />
    </div>
  );
}
