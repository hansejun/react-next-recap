"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { emptyStats, runPull, runPush, type Stats } from "./event-pipe";

export type BackpressureVariant = "push" | "pull";

export const RUN_MS = 3_000;

const VARIANT_LABEL: Record<BackpressureVariant, string> = {
  push: "setInterval → 배열 대기열 → 소비자 (push)",
  pull: "for await (const e of logEvents()) (pull)",
};

export function BackpressureDemo({ variant }: { variant: BackpressureVariant }) {
  const [snapshot, setSnapshot] = useState<Stats | null>(null);
  const [running, setRunning] = useState(false);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const start = () => {
    const stats = emptyStats();
    stop.current = variant === "push" ? runPush(stats) : runPull(stats);
    setRunning(true);
    // 100ms마다 화면에 옮기고, 3초 뒤 멈춘다
    const startedAt = performance.now();
    const timer = setInterval(() => {
      setSnapshot({ ...stats });
      if (performance.now() - startedAt >= RUN_MS) {
        clearInterval(timer);
        stop.current?.();
        stop.current = null;
        setRunning(false);
      }
    }, 100);
  };

  const fill = snapshot ? Math.min(100, (snapshot.queue / 450) * 100) : 0;

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <div className="flex items-center gap-2">
        <button type="button" data-action={`run-${variant}`} onClick={start} disabled={running} className={buttonClass}>
          3초 동안 실행
        </button>
        <span className="text-xs text-neutral-500">{running ? "실행 중..." : snapshot ? "완료" : "대기"}</span>
      </div>
      <div className="space-y-1">
        <div className="h-2 overflow-hidden rounded bg-neutral-100 dark:bg-neutral-900">
          <div
            className={`h-full ${fill > 30 ? "bg-rose-500" : "bg-neutral-500"}`}
            style={{ width: `${Math.max(fill, snapshot && snapshot.queue > 0 ? 1 : 0)}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500">대기열 {snapshot ? fmt(snapshot.queue) : 0}건</p>
      </div>
      <StatGrid
        stats={[
          {
            metric: "maxQueue",
            id: `queue-${variant}`,
            value: snapshot ? `${fmt(snapshot.maxQueue)}건` : null,
            warn: (snapshot?.maxQueue ?? 0) > 10,
          },
          { metric: "latency", id: `latency-${variant}`, value: snapshot ? `${fmt(Math.round(snapshot.latency))}ms` : null },
          {
            metric: "consumed",
            id: `consumed-${variant}`,
            value: snapshot ? `${fmt(snapshot.consumed)} / ${fmt(snapshot.produced)}건` : null,
          },
        ]}
      />
    </DemoCard>
  );
}
