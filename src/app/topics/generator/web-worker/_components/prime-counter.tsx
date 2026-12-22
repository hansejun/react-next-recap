"use client";

import { useEffect, useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, Meter, StatGrid, StatusPill, Verdict } from "../../_components/demo-ui";
import { countPrimes, LIMIT, type Progress } from "./prime-count";
import type { WorkerMessage } from "./prime.worker";
import { createPrimeWorker, streamPrimeCount } from "./worker-stream";

export type WorkerVariant = "main" | "once" | "stream";

const VARIANT_TITLE: Record<WorkerVariant, string> = {
  main: "메인 스레드에서 계산",
  once: "워커 + onmessage: 끝나면 결과를 한 번에 받는 방식",
  stream: "워커 + 비동기 제너레이터: yield마다 진행률을 받는 방식",
};

interface RunMetrics {
  firstResult: number | null;
  total: number | null;
  longTask: number;
  /** Long Task 기록이 확정되었는지 (끝난 뒤 100ms 기다린 다음 true) */
  settled: boolean;
}

/** requestAnimationFrame으로 움직이는 점. 메인 스레드가 막히면 멈춘다. */
function FrameTicker() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const tick = (time: number) => {
      // 트랙(160px) 안을 왕복한다
      if (ref.current) ref.current.style.transform = `translateX(${(Math.sin(time / 250) + 1) * 74}px)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-neutral-700 dark:text-neutral-300">화면 상태</span>
      <span aria-hidden className="relative h-3 w-40 rounded-full bg-neutral-200 dark:bg-neutral-800">
        <span ref={ref} className="absolute top-0 left-0 size-3 rounded-full bg-foreground" />
      </span>
      <span className="text-neutral-600 dark:text-neutral-400">점이 멈추면 메인 스레드가 막힌 것입니다</span>
    </div>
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
      settled: false,
    }));
  };

  // Long Task는 작업이 끝난 뒤에 보고되므로 조금 기다렸다가 확정한다
  const finish = () => {
    setRunning(false);
    setTimeout(() => setMetrics((prev) => prev && { ...prev, longTask: Math.round(longTask.current), settled: true }), 100);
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
  const state = running ? "running" : metrics?.total != null ? "done" : "idle";
  const settled = metrics?.settled === true && metrics.total != null;
  const blocked = (metrics?.longTask ?? 0) > 50;
  const tone = !settled ? "neutral" : blocked ? "bad" : variant === "stream" ? "good" : "neutral";

  return (
    <LiveDemo title={VARIANT_TITLE[variant]} task={`'${fmt(LIMIT)}까지 소수 세기'를 누르고, 계산하는 동안 점이 계속 움직이는지 보세요.`}>
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton
          variant="primary"
          data-action={`start-${variant}`}
          onClick={(event) => start(event.timeStamp)}
          disabled={running}
        >
          {running ? "계산 중..." : `${fmt(LIMIT)}까지 소수 세기`}
        </DemoButton>
        {variant === "stream" && running && (
          <DemoButton onClick={() => (cancelled.current = true)}>취소</DemoButton>
        )}
        <StatusPill state={state} labels={["대기", "계산 중", "완료"]} />
      </div>
      <FrameTicker />
      <Meter
        label="진행률"
        valueText={progress ? `${percent}% · 소수 ${fmt(progress.primes)}개` : variant === "once" && running ? "결과를 기다리는 중" : "-"}
        ratio={percent / 100}
      />
      <StatGrid
        stats={[
          {
            metric: "longTask",
            id: `longtask-${variant}`,
            value: metrics ? `${metrics.longTask}ms` : null,
            tone: settled ? (blocked ? "bad" : "good") : "neutral",
          },
          {
            metric: "firstResult",
            id: `first-${variant}`,
            value: metrics?.firstResult != null ? `${fmt(metrics.firstResult)}ms` : null,
          },
          { metric: "totalTime", id: `total-${variant}`, value: metrics?.total != null ? `${fmt(metrics.total)}ms` : null },
        ]}
      />
      <Verdict tone={tone}>
        {running
          ? variant === "main"
            ? "계산 중입니다."
            : variant === "once"
              ? "워커가 계산 중입니다. 점은 계속 움직이지만 끝날 때까지 진행률은 오지 않습니다."
              : `워커가 계산 중입니다. 점은 계속 움직이고 진행률이 ${percent}%까지 왔습니다.`
          : !settled
            ? metrics
              ? "결과를 정리하는 중입니다."
              : "버튼을 누르면 결과가 여기에 나옵니다. 계산하는 동안 점이 멈추지 않을수록 좋습니다."
            : blocked
              ? `계산하는 ${fmt(metrics!.longTask)}ms 동안 화면이 멈췄습니다(점이 멈췄다면 그때 클릭과 입력도 받지 못한 것입니다). 진행률도 없이 ${fmt(metrics!.total!)}ms 뒤 결과가 한꺼번에 나왔습니다.`
              : variant === "once"
                ? `화면은 멈추지 않았습니다(Long Task ${metrics!.longTask}ms). 하지만 첫 결과가 ${fmt(metrics!.firstResult!)}ms 뒤, 모두 끝나서야 한 번에 나왔습니다. 그동안 얼마나 진행됐는지 알 수 없었습니다.`
                : `화면은 멈추지 않았고(Long Task ${metrics!.longTask}ms) 첫 진행률이 ${fmt(metrics!.firstResult!)}ms 만에 나왔습니다. 전체 완료(${fmt(metrics!.total!)}ms)는 한 번에 받는 방식과 비슷합니다.`}
      </Verdict>
    </LiveDemo>
  );
}
