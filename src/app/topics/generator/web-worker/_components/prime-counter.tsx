"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { countPrimes, LIMIT, type Progress } from "./prime-count";
import type { WorkerMessage } from "./prime.worker";
import { createPrimeWorker, streamPrimeCount } from "./worker-stream";

export type WorkerVariant = "main" | "once" | "stream";

const VARIANT_LABEL: Record<WorkerVariant, string> = {
  main: "메인 스레드에서 계산",
  once: "워커 + onmessage (끝나면 한 번)",
  stream: "워커 + 비동기 제너레이터 (yield마다)",
};

interface RunMetrics {
  firstResult: number | null;
  total: number | null;
  longTask: number;
}

/** requestAnimationFrame으로 움직이는 점. 메인 스레드가 막히면 멈춘다. */
function FrameTicker() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const tick = (time: number) => {
      if (ref.current) ref.current.style.transform = `translateX(${(Math.sin(time / 250) + 1) * 60}px)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <span className="relative inline-block h-2 w-32 rounded bg-neutral-100 align-middle dark:bg-neutral-900">
      <span ref={ref} className="absolute top-0 left-0 h-2 w-2 rounded-full bg-neutral-500" />
    </span>
  );
}

export function PrimeCounter({ variant }: { variant: WorkerVariant }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [running, setRunning] = useState(false);
  const [metrics, setMetrics] = useState<RunMetrics | null>(null);
  const cancelled = useRef(false);
  const longTask = useRef(0);
  const startedAt = useRef(0);

  // 실행 중에 일어난 Long Task 중 가장 긴 것을 기록한다
  useEffect(() => {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.startTime >= startedAt.current - 1) longTask.current = Math.max(longTask.current, entry.duration);
      }
    });
    try {
      observer.observe({ type: "longtask" });
    } catch {
      // Long Task API를 지원하지 않는 브라우저
    }
    return () => observer.disconnect();
  }, []);

  /** 결과가 하나 도착할 때마다 화면과 지표를 갱신한다 */
  const report = (next: Progress, done: boolean) => {
    const elapsed = Math.round(performance.now() - startedAt.current);
    setProgress(next);
    setMetrics((prev) => ({
      firstResult: prev?.firstResult ?? elapsed,
      total: done ? elapsed : null,
      longTask: Math.round(longTask.current),
    }));
  };

  // Long Task는 작업이 끝난 뒤에 보고되므로 조금 기다렸다가 확정한다
  const finish = () => {
    setRunning(false);
    setTimeout(() => setMetrics((prev) => prev && { ...prev, longTask: Math.round(longTask.current) }), 100);
  };

  const start = async (clickedAt: number) => {
    startedAt.current = clickedAt;
    longTask.current = 0;
    cancelled.current = false;
    setProgress(null);
    setMetrics(null);
    setRunning(true);

    if (variant === "main") {
      // 메인 스레드에서 끝까지 계산한다. 그동안 화면은 멈춘다.
      let last: Progress | null = null;
      for (const next of countPrimes(LIMIT)) last = next;
      report(last!, true);
      finish();
      return;
    }

    if (variant === "once") {
      // 흔한 워커 사용: 요청을 보내고, 결과가 오면 콜백에서 처리한다
      const worker = createPrimeWorker();
      worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
        report(event.data.progress, true);
        worker.terminate();
        finish();
      };
      worker.postMessage({ mode: "once", limit: LIMIT });
      return;
    }

    // 워커가 yield할 때마다 보낸 결과를 for await로 하나씩 꺼낸다
    let last: Progress | null = null;
    for await (const next of streamPrimeCount(LIMIT)) {
      // break하면 streamPrimeCount의 finally가 실행되어 워커가 정리된다
      if (cancelled.current) break;
      last = next;
      report(next, false);
    }
    if (last && !cancelled.current) report(last, true);
    finish();
  };

  const percent = progress ? Math.round((progress.checked / progress.limit) * 100) : 0;

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-action={`start-${variant}`}
          onClick={(event) => start(event.timeStamp)}
          disabled={running}
          className={buttonClass}
        >
          {fmt(LIMIT)}까지 소수 세기
        </button>
        {variant === "stream" && running && (
          <button type="button" onClick={() => (cancelled.current = true)} className={buttonClass}>
            취소
          </button>
        )}
        <span className="ml-auto">
          <FrameTicker />
        </span>
      </div>
      <div className="space-y-1">
        <div className="h-1.5 overflow-hidden rounded bg-neutral-100 dark:bg-neutral-900">
          <div className="h-full bg-neutral-500 transition-[width]" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-xs text-neutral-500">
          {progress ? `${percent}% · 소수 ${fmt(progress.primes)}개` : running ? "계산 중..." : "대기"}
        </p>
      </div>
      <StatGrid
        stats={[
          { metric: "longTask", id: `longtask-${variant}`, value: metrics ? `${metrics.longTask}ms` : null },
          {
            metric: "firstResult",
            id: `first-${variant}`,
            value: metrics?.firstResult != null ? `${fmt(metrics.firstResult)}ms` : null,
          },
          { metric: "totalTime", id: `total-${variant}`, value: metrics?.total != null ? `${fmt(metrics.total)}ms` : null },
        ]}
      />
    </DemoCard>
  );
}
