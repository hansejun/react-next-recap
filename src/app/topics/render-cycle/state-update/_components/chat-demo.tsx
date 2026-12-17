"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { buttonClass, DemoCard, StatGrid, TraceTimeline } from "../../_components/demo-ui";
import type { TraceEntry } from "../../_components/flow-types";
import { afterPaint, createRecorder } from "../../_components/recorder";

export type ChatVariant = "handler" | "layout";

const LABEL: Record<ChatVariant, string> = {
  handler: "핸들러에서 바로 스크롤",
  layout: "커밋 뒤 useLayoutEffect에서 스크롤",
};

const INITIAL = ["안녕하세요, 주문 문의드려요", "네, 어떤 점이 궁금하세요?", "배송은 언제 되나요?", "오늘 오후에 출발합니다"];
const REPLIES = ["감사합니다!", "송장 번호도 알려 주세요", "문 앞에 놓아 주세요"];

const recorders = { handler: createRecorder(), layout: createRecorder() };

function scrollToBottom(list: HTMLElement) {
  list.scrollTop = list.scrollHeight;
}

export function ChatDemo({ variant }: { variant: ChatVariant }) {
  const recorder = recorders[variant];
  const [messages, setMessages] = useState(INITIAL);
  const [result, setResult] = useState<{ gap: number; paint: number; trace: TraceEntry[] } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  recorder.mark("react", `렌더: 메시지 ${messages.length}개로 계산`);

  const send = (clickedAt: number) => {
    const list = listRef.current!;
    recorder.start(clickedAt);
    recorder.mark("loop", "click 핸들러 시작");
    // setMessages보다 먼저 예약했으므로 React의 마이크로태스크 바로 앞에서 실행된다
    queueMicrotask(() => recorder.mark("loop", "마이크로태스크 실행 시작"));

    setMessages((prev) => [...prev, REPLIES[prev.length % REPLIES.length]]);
    recorder.mark("loop", `setMessages 직후: DOM에는 아직 ${list.children.length}개`);
    if (variant === "handler") scrollToBottom(list); // 아직 새 메시지가 DOM에 없다
    recorder.mark("loop", "핸들러 끝");

    requestAnimationFrame(() => recorder.mark("browser", "requestAnimationFrame"));
    afterPaint((paintedAt) => {
      recorder.mark("browser", "페인트 완료");
      setResult({
        gap: Math.round(list.scrollHeight - list.clientHeight - list.scrollTop),
        paint: paintedAt - clickedAt,
        trace: recorder.stop(),
      });
    });
  };

  useLayoutEffect(() => {
    const list = listRef.current!;
    recorder.mark("react", `커밋 · useLayoutEffect: DOM에 ${list.children.length}개`);
    if (variant === "layout") scrollToBottom(list);
  }, [messages, recorder, variant]);

  useEffect(() => {
    recorder.mark("react", "useEffect");
  }, [messages, recorder]);

  return (
    <DemoCard label={LABEL[variant]}>
      <ul ref={listRef} data-list={variant} className="h-32 space-y-2 overflow-y-auto overscroll-contain text-sm">
        {messages.map((message, index) => (
          <li key={index} className="w-fit rounded-lg bg-neutral-100 px-3 py-1.5 dark:bg-neutral-800">
            {message}
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button type="button" data-run={variant} onClick={(event) => send(event.timeStamp)} className={buttonClass}>
          메시지 보내기
        </button>
        <button type="button" onClick={() => setMessages(INITIAL)} className={buttonClass}>
          처음부터
        </button>
      </div>
      <StatGrid
        stats={[
          { metric: "scrollGap", id: `gap-${variant}`, value: result && `${result.gap}px`, warn: (result?.gap ?? 0) > 1 },
          { metric: "nextPaint", id: `paint-${variant}`, value: result && `${result.paint.toFixed(1)}ms` },
        ]}
      />
      <TraceTimeline entries={result?.trace ?? null} id={variant} />
    </DemoCard>
  );
}
