"use client";

import { useEffect, useRef, useState } from "react";
import { DemoButton } from "@/components/live-demo";
import { startFakeSocket } from "./dashboard-state";
import { markAction, RenderTotal, type Variant } from "./render-stats";

/**
 * React 밖에서 들어오는 메시지를 흉내 낸다.
 * onMessage는 컴포넌트가 아닌 모듈 함수이고, 웹소켓 핸들러가 호출하는 것과 같은 방식이다.
 */
export function ExternalToolbar({ variant, onMessage }: { variant: Variant; onMessage: () => void }) {
  const [running, setRunning] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  // 메시지가 올 때마다 결과 기준점을 잡고 상태를 바꾼다
  const receive = () => {
    markAction(variant, "React 밖에서 메시지가 도착했습니다");
    onMessage();
  };

  return (
    <div className="space-y-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
      <div>
        <p className="text-sm font-semibold">React 밖에서 값 바꾸기</p>
        <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          웹소켓 핸들러처럼 컴포넌트 바깥의 코드가 상태를 바꾸는 상황입니다. 바뀌는 값은 알림 하나뿐입니다.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton data-action={`push-${variant}`} onClick={receive}>
          메시지 1건 수신
        </DemoButton>
        <DemoButton
          data-action={`socket-${variant}`}
          aria-pressed={running}
          onClick={() => {
            if (running) {
              stopRef.current?.();
              stopRef.current = null;
            } else {
              stopRef.current = startFakeSocket(receive);
            }
            setRunning(!running);
          }}
        >
          {running ? "1초마다 수신 중지" : "1초마다 수신 시작"}
        </DemoButton>
        {running && (
          <span role="status" className="flex items-center gap-1.5 text-sm font-medium">
            <span aria-hidden className="size-2 rounded-full bg-emerald-600 motion-safe:animate-pulse dark:bg-emerald-400" />
            수신 중
          </span>
        )}
        <span className="ml-auto">
          <RenderTotal variant={variant} />
        </span>
      </div>
    </div>
  );
}
