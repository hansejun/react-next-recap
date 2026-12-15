"use client";

import { useEffect } from "react";

export interface SuspenseDemoMetrics {
  type: "suspense-demo-metrics";
  /** 지금까지 내려받은 JS의 전송 크기 합(byte) */
  jsBytes: number;
  /** 가장 긴 Long Task(ms) */
  longestTask: number;
  /** [data-mark] 요소가 DOM에 도착한 시각, 상호작용 가능 시각 등 */
  marks: Record<string, number>;
}

/** 데모 페이지의 지표를 모아 부모 창(글 안의 iframe 틀)으로 보낸다 */
export function PerfReporter() {
  useEffect(() => {
    let longestTask = 0;
    const longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) longestTask = Math.max(longestTask, Math.round(entry.duration));
    });
    try {
      longTaskObserver.observe({ type: "longtask", buffered: true });
    } catch {
      // Long Task API를 지원하지 않는 브라우저
    }

    const report = () => {
      const scripts = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter(
        (entry) => entry.initiatorType === "script" || entry.name.endsWith(".js"),
      );
      const metrics: SuspenseDemoMetrics = {
        type: "suspense-demo-metrics",
        jsBytes: scripts.reduce((sum, entry) => sum + entry.transferSize, 0),
        longestTask,
        marks: { ...window.__marks },
      };
      window.parent.postMessage(metrics, window.location.origin);
    };

    const timer = setInterval(report, 250);
    return () => {
      clearInterval(timer);
      longTaskObserver.disconnect();
    };
  }, []);

  return null;
}
