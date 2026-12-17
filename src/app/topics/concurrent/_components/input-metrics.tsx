"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoResult } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC } from "./metric-definitions";

interface Metrics {
  /** 측정된 키 입력 상호작용 수 */
  interactions: number;
  /** 가장 느린 상호작용의 지연 시간 (입력 → 다음 화면 표시) */
  maxLatency: number;
  /** 상호작용 지연 시간 평균 */
  avgLatency: number;
  /** 50ms를 넘긴 Long Task 수 */
  longTasks: number;
  /** Total Blocking Time: 각 Long Task에서 50ms를 넘은 부분의 합 */
  totalBlockingTime: number;
}

// TypeScript 기본 DOM 타입에 아직 없는 Event Timing API 필드 보완
type EventTimingEntry = PerformanceEventTiming & { interactionId?: number };
type EventObserverInit = PerformanceObserverInit & { durationThreshold?: number };

const EMPTY: Metrics = {
  interactions: 0,
  maxLatency: 0,
  avgLatency: 0,
  longTasks: 0,
  totalBlockingTime: 0,
};

/**
 * 키 입력 반응성을 실시간으로 측정하는 패널.
 *
 * - Event Timing API: 상호작용(interactionId)별 지연 시간을 측정한다. INP(Interaction to Next Paint)의 기반 데이터다.
 * - Long Task API: 메인 스레드를 50ms 넘게 점유한 작업을 측정한다. TBT(Total Blocking Time)의 기반 데이터다.
 *
 * 지원 브라우저: Chromium 계열 (Chrome, Edge)
 */
export function InputMetrics() {
  const [metrics, setMetrics] = useState<Metrics>(EMPTY);
  const [resetKey, setResetKey] = useState(0);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const types = PerformanceObserver.supportedEntryTypes;
    if (!types.includes("event") || !types.includes("longtask")) {
      // 브라우저 지원 여부는 마운트 후에만 알 수 있다
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSupported(false);
      return;
    }

    // 상호작용 하나에 keydown/keypress/input/keyup 등 여러 이벤트가 묶이므로 interactionId 기준 최댓값을 쓴다
    const latencyById = new Map<number, number>();
    let longTasks = 0;
    let totalBlockingTime = 0;

    const publish = () => {
      const latencies = [...latencyById.values()];
      setMetrics({
        interactions: latencies.length,
        maxLatency: latencies.length ? Math.max(...latencies) : 0,
        avgLatency: latencies.length
          ? latencies.reduce((sum, value) => sum + value, 0) / latencies.length
          : 0,
        longTasks,
        totalBlockingTime,
      });
    };

    const eventObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as EventTimingEntry[]) {
        if (!entry.interactionId || !entry.name.startsWith("key")) continue;
        const prev = latencyById.get(entry.interactionId) ?? 0;
        latencyById.set(entry.interactionId, Math.max(prev, entry.duration));
      }
      publish();
    });
    // durationThreshold 최솟값(16ms) 미만의 빠른 상호작용은 보고되지 않는다
    eventObserver.observe({ type: "event", durationThreshold: 16 } as EventObserverInit);

    const longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        longTasks += 1;
        totalBlockingTime += Math.max(0, entry.duration - 50);
      }
      publish();
    });
    longTaskObserver.observe({ type: "longtask" });

    return () => {
      eventObserver.disconnect();
      longTaskObserver.disconnect();
      setMetrics(EMPTY);
    };
  }, [resetKey]);

  if (!supported) {
    return (
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        이 브라우저는 Event Timing / Long Task API를 지원하지 않아 지표를 측정할 수 없습니다. Chrome에서
        확인하세요.
      </p>
    );
  }

  const items = [
    { ...METRIC.maxLatency, value: `${Math.round(metrics.maxLatency)}ms`, bad: metrics.maxLatency > 200 },
    { ...METRIC.avgLatency, value: `${Math.round(metrics.avgLatency)}ms`, bad: metrics.avgLatency > 200 },
    { ...METRIC.longTasks, value: `${metrics.longTasks}개`, bad: false },
    { ...METRIC.totalBlockingTime, value: `${Math.round(metrics.totalBlockingTime)}ms`, bad: false },
  ];

  // 입력이 200ms 넘게 걸리면 INP 기준으로 "느림"이다
  const slow = metrics.interactions > 0 && metrics.maxLatency > 200;

  return (
    <div className="space-y-3">
      <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
        {metrics.interactions === 0 ? (
          <span className="text-neutral-600 dark:text-neutral-400">
            위 입력창에 타이핑해 보세요. 키 입력이 얼마나 늦게 반영됐는지 여기에 알려 줍니다.
          </span>
        ) : (
          <>
            <span className={slow ? "font-semibold text-rose-700 dark:text-rose-300" : "font-semibold text-emerald-700 dark:text-emerald-300"}>
              {slow ? "입력이 느렸습니다." : "입력이 빨랐습니다."}
            </span>{" "}
            <span className="whitespace-nowrap">
              가장 느린 키 입력
              <span className="mx-0.5 font-mono text-xl font-semibold tabular-nums">{Math.round(metrics.maxLatency)}</span>ms
            </span>{" "}
            <span className="text-neutral-600 dark:text-neutral-400">(200ms를 넘으면 느린 것으로 봅니다)</span>
          </>
        )}
      </DemoResult>
      <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <span>실시간 지표 · 16ms 이상 걸린 키 입력 {metrics.interactions}회</span>
          <DemoButton variant="quiet" className="h-8 px-2" onClick={() => setResetKey((key) => key + 1)}>
            초기화
          </DemoButton>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item) => (
            <div key={item.name}>
              <dt className="text-xs text-neutral-600 dark:text-neutral-400">
                <Term description={item.description}>{item.name}</Term>
              </dt>
              <dd
                className={`font-mono text-lg tabular-nums ${item.bad ? "text-rose-700 dark:text-rose-300" : ""}`}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
