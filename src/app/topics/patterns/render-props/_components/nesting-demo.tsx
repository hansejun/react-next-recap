"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEMO_TONE, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC } from "./metrics";
import { useMouse, useOnline, useWindowSize } from "./use-environment";

// 래퍼가 몇 겹 쌓였는지 세기 위한 Context. 래퍼(render props 컴포넌트)를 지날 때마다 1씩 늘린다.
const DepthContext = createContext(0);

function Depth({ children }: { children: ReactNode }) {
  const depth = useContext(DepthContext);
  return <DepthContext.Provider value={depth + 1}>{children}</DepthContext.Provider>;
}

// --- render props 버전: 로직마다 컴포넌트가 하나씩 필요하다 ---
function Mouse({ children }: { children: (p: { x: number; y: number }) => ReactNode }) {
  const position = useMouse();
  return <Depth>{children(position)}</Depth>;
}
function WindowSize({ children }: { children: (width: number) => ReactNode }) {
  const width = useWindowSize();
  return <Depth>{children(width)}</Depth>;
}
function Online({ children }: { children: (online: boolean) => ReactNode }) {
  const online = useOnline();
  return <Depth>{children(online)}</Depth>;
}

function Readout({ x, y, width, online, variant }: { x: number; y: number; width: number; online: boolean; variant: string }) {
  const depth = useContext(DepthContext);
  return (
    <div className="space-y-3">
      <p className="rounded border border-neutral-300 px-3 py-2 font-mono text-xs tabular-nums text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">
        마우스 ({x}, {y}) · 창 너비 {width}px · {online ? "온라인" : "오프라인"}
      </p>
      <DemoResult className="min-h-[5.5rem]">
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${depth > 0 ? DEMO_TONE.bad.pill : DEMO_TONE.good.pill}`}>
            {depth > 0 ? "중첩됨" : "평평함"}
          </span>
          같은 세 값을 얻으려고{" "}
          {depth > 0 ? "render props 컴포넌트를 겹쳐 썼습니다." : "래퍼 컴포넌트 없이 훅 세 줄만 썼습니다."}{" "}
          <Term description={METRIC.wrapperDepth.description}>{METRIC.wrapperDepth.name}</Term>:{" "}
          <span data-stat={`depth-${variant}`} className="font-mono font-semibold tabular-nums">
            {depth}
          </span>
        </p>
      </DemoResult>
    </div>
  );
}

function NestedVersion() {
  return (
    <Mouse>
      {({ x, y }) => (
        <WindowSize>
          {(width) => (
            <Online>{(online) => <Readout x={x} y={y} width={width} online={online} variant="nested" />}</Online>
          )}
        </WindowSize>
      )}
    </Mouse>
  );
}

// --- 훅 버전: 한 줄씩, 트리는 평평하다 ---
function HookVersion() {
  const { x, y } = useMouse();
  const width = useWindowSize();
  const online = useOnline();
  return <Readout x={x} y={y} width={width} online={online} variant="hooks" />;
}

/** 로직 3개를 쓰는 화면을 render props 중첩과 훅으로 각각 만든 비교 */
export function NestingDemo({ variants }: { variants: ("nested" | "hooks")[] }) {
  return (
    <LiveDemo
      title="같은 값 세 개를 얻는 두 방법"
      task="마우스를 움직이고 브라우저 창 너비를 바꿔 보세요. 값은 똑같이 갱신되는데, 값을 얻으려고 코드가 몇 겹 감싸는지 아래 결과 영역에서 비교합니다."
    >
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {variants.includes("nested") && (
          <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
            <p className="text-sm font-semibold">render props 3겹 중첩</p>
            <NestedVersion />
          </div>
        )}
        {variants.includes("hooks") && (
          <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
            <p className="text-sm font-semibold">훅 3줄</p>
            <HookVersion />
          </div>
        )}
      </div>
    </LiveDemo>
  );
}
