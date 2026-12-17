"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { buttonClass, DemoCard, StatGrid } from "../../_components/demo-ui";

export type LoopKind = "render" | "layout" | "effect";

const RUN_MS = 1000;

// 반복 중 일어난 일. 렌더와 effect에서 세므로 React state로 두지 않는다 (세는 것이 또 렌더를 일으킨다)
const stats: Record<LoopKind, { renders: number; frames: number; until: number; crashed: boolean }> = {
  render: { renders: 0, frames: 0, until: 0, crashed: false },
  layout: { renders: 0, frames: 0, until: 0, crashed: false },
  effect: { renders: 0, frames: 0, until: 0, crashed: false },
};
const count = (kind: LoopKind) => {
  stats[kind].renders += 1;
};
/** 데모용 안전장치: 1초가 지나면 반복을 멈춘다 */
const expired = (kind: LoopKind) => performance.now() > stats[kind].until;

/** 고리 1: 렌더 중 setState */
function RenderLoop() {
  const [open, setOpen] = useState(false);
  count("render");
  // onClick={setOpen(true)}: 함수를 넘기지 않고 렌더할 때마다 호출한다
  // eslint-disable-next-line react-hooks/set-state-in-render -- 무한 렌더를 일부러 만든다
  const handler = setOpen(true) as unknown as undefined;
  return (
    <button type="button" onClick={handler} className={buttonClass}>
      {open ? "열림" : "닫힘"}
    </button>
  );
}

/** 고리 2: useLayoutEffect의 setState */
function LayoutLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  count("layout");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 의존성 배열이 없어 매 커밋마다 실행된다
  useLayoutEffect(() => {
    // 잰 높이에 여백을 더해 다시 높이로 쓴다. 잴 때마다 2px씩 커진다
    setHeight(ref.current!.offsetHeight + 2);
  });
  return (
    <div ref={ref} style={{ minHeight: height }} className="text-xs">
      높이 {height}px
    </div>
  );
}

/** 고리 3: useEffect의 setState */
function EffectLoop() {
  const [tick, setTick] = useState(0);
  count("effect");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 의존성 배열이 없어 매 커밋마다 실행된다
  useEffect(() => {
    if (expired("effect")) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 무한 렌더를 일부러 만든다
    setTick(tick + 1);
  });
  return <p className="font-mono text-xs tabular-nums">tick {tick}</p>;
}

const LOOPS: { kind: LoopKind; label: string; Component: () => React.ReactNode }[] = [
  { kind: "render", label: "렌더 중 setState", Component: RenderLoop },
  { kind: "layout", label: "useLayoutEffect에서 setState", Component: LayoutLoop },
  { kind: "effect", label: "useEffect에서 setState", Component: EffectLoop },
];

function LoopCard({ kind, label, Component }: (typeof LOOPS)[number]) {
  const [runId, setRunId] = useState(0); // 0이면 실행 전
  const [result, setResult] = useState<{ renders: number; frames: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = () => {
    const current = stats[kind];
    const startedAt = performance.now();
    Object.assign(current, { renders: 0, frames: 0, until: startedAt + RUN_MS, crashed: false });
    setResult(null);
    setError(null);
    setRunId((id) => id + 1);

    const frame = () => {
      // 에러로 끝난 고리는 첫 프레임 전에 이미 끝나 있다
      if (current.crashed || expired(kind)) {
        setResult({ renders: current.renders, frames: current.frames });
        return;
      }
      current.frames += 1;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  return (
    <DemoCard label={label}>
      <button type="button" data-run={kind} onClick={run} className={buttonClass}>
        실행
      </button>
      <div className="min-h-10">
        {runId > 0 && (
          <ErrorBoundary
            key={runId}
            onError={(caught) => {
              stats[kind].crashed = true;
              setError(caught instanceof Error ? caught.message : String(caught));
            }}
            fallback={<p className="text-xs text-rose-600 dark:text-rose-400">React가 에러를 던져 중단</p>}
          >
            <Component />
          </ErrorBoundary>
        )}
      </div>
      <StatGrid
        stats={[
          { metric: "renders", id: `renders-${kind}`, value: result && result.renders.toLocaleString("ko-KR"), warn: true },
          { metric: "frames", id: `frames-${kind}`, value: result && result.frames.toLocaleString("ko-KR") },
        ]}
      />
      {error && (
        <p data-error={kind} className="text-[11px] leading-4 break-words text-neutral-500">
          {error}
        </p>
      )}
    </DemoCard>
  );
}

export function LoopDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {LOOPS.map((loop) => (
        <LoopCard key={loop.kind} {...loop} />
      ))}
    </div>
  );
}
