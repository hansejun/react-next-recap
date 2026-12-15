"use client";

import { useEffect, useRef, useState } from "react";
import { startFakeSocket } from "./dashboard-state";
import type { Variant } from "./render-stats";

/**
 * React 밖에서 들어오는 메시지를 흉내 낸다.
 * onMessage는 컴포넌트가 아닌 모듈 함수이고, 웹소켓 핸들러가 호출하는 것과 같은 방식이다.
 */
export function ExternalToolbar({ variant, onMessage }: { variant: Variant; onMessage: () => void }) {
  const [running, setRunning] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  const button =
    "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-neutral-500">React 밖:</span>
      <button type="button" data-action={`push-${variant}`} onClick={onMessage} className={button}>
        메시지 1건 수신
      </button>
      <button
        type="button"
        data-action={`socket-${variant}`}
        onClick={() => {
          if (running) {
            stopRef.current?.();
            stopRef.current = null;
          } else {
            stopRef.current = startFakeSocket(onMessage);
          }
          setRunning(!running);
        }}
        className={button}
      >
        {running ? "1초마다 수신 중지" : "1초마다 수신 시작"}
      </button>
    </div>
  );
}
