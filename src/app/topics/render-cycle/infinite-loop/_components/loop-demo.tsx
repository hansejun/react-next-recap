"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Emph, StatGrid } from "../../_components/demo-ui";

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

/** 무한 루프 1: 렌더 중 setState */
function RenderLoop() {
  const [open, setOpen] = useState(false);
  count("render");
  // onClick={setOpen(true)}: 함수를 넘기지 않고 렌더할 때마다 호출한다
  // eslint-disable-next-line react-hooks/set-state-in-render -- 무한 렌더를 일부러 만든다
  const handler = setOpen(true) as unknown as undefined;
  return (
    <DemoButton onClick={handler}>{open ? "열림" : "닫힘"}</DemoButton>
  );
}

/** 무한 루프 2: useLayoutEffect의 setState */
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

/** 무한 루프 3: useEffect의 setState */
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

function LoopCard({ kind, label, Component, first }: (typeof LOOPS)[number] & { first: boolean }) {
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
    <div className="flex min-w-0 flex-col gap-3 rounded-md border border-neutral-200 p-4 leading-6 dark:border-neutral-800">
      <p className="min-h-12 text-sm leading-6 font-semibold">{label}</p>
      <div>
        <DemoButton variant={first ? "primary" : "outline"} data-run={kind} onClick={run}>
          실행
        </DemoButton>
      </div>
      <div className="min-h-14">
        {runId > 0 && (
          <ErrorBoundary
            key={runId}
            onError={(caught) => {
              stats[kind].crashed = true;
              setError(caught instanceof Error ? caught.message : String(caught));
            }}
            fallback={<p className="text-sm font-medium text-rose-700 dark:text-rose-300">React가 에러를 던져 중단</p>}
          >
            <Component />
          </ErrorBoundary>
        )}
      </div>
      <DemoResult className="min-h-36 text-xs leading-6">
        {!result ? (
          <span className="text-neutral-600 dark:text-neutral-400">실행하면 1초 동안 일어난 일이 여기에 나옵니다.</span>
        ) : kind === "effect" ? (
          <>
            에러 없이 <Emph tone="bad">1초 내내 렌더를 반복했습니다.</Emph> 프레임도 그려져서 화면이 정상으로 보입니다.
          </>
        ) : (
          <>
            React가 <Emph>에러를 던져 반복을 끊었습니다.</Emph> 렌더 {result.renders.toLocaleString("ko-KR")}회 만에 멈췄습니다.
          </>
        )}
      </DemoResult>
      <StatGrid
        stack
        stats={[
          { metric: "renders", id: `renders-${kind}`, value: result && result.renders.toLocaleString("ko-KR"), warn: true },
          { metric: "frames", id: `frames-${kind}`, value: result && result.frames.toLocaleString("ko-KR") },
        ]}
      />
      <div className="min-h-12">
        {error && (
          <p
            data-error={kind}
            title={error}
            className="line-clamp-3 text-[11px] leading-4 break-words text-neutral-600 dark:text-neutral-400"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function LoopDemo() {
  return (
    <LiveDemo
      title="무한 렌더링이 되는 세 가지 경우"
      task="'렌더 중 setState'의 실행을 누르세요. 그다음 다른 두 항목도 눌러, 어떤 경우는 에러로 끊기고 어떤 경우는 1초 내내 반복하는지 비교하세요."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {LOOPS.map((loop, index) => (
          <LoopCard key={loop.kind} {...loop} first={index === 0} />
        ))}
      </div>
    </LiveDemo>
  );
}
