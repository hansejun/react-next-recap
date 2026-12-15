"use client";

import { createContext, useContext, type ReactNode } from "react";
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
    <div className="space-y-2">
      <p className="font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
        마우스 ({x}, {y}) · 창 너비 {width}px · {online ? "온라인" : "오프라인"}
      </p>
      <p className="text-xs text-neutral-500">
        <Term description={METRIC.wrapperDepth.description}>{METRIC.wrapperDepth.name}</Term>:{" "}
        <span data-stat={`depth-${variant}`} className="font-mono tabular-nums text-foreground">
          {depth}
        </span>
      </p>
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
    <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {variants.includes("nested") && (
        <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
          <p className="font-mono text-xs text-neutral-500">render props 3겹 중첩</p>
          <NestedVersion />
        </div>
      )}
      {variants.includes("hooks") && (
        <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
          <p className="font-mono text-xs text-neutral-500">훅 3줄</p>
          <HookVersion />
        </div>
      )}
    </div>
  );
}
