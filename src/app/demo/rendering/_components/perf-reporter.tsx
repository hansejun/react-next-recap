"use client";

import { useEffect } from "react";

export interface DemoMetrics {
  type: "rendering-demo-metrics";
  /** 첫 바이트 도착 (responseStart) */
  ttfb: number;
  /** 첫 콘텐츠가 그려진 시각 */
  fcp: number | null;
  /** 가장 큰 콘텐츠가 그려진 시각 */
  lcp: number | null;
  /** HTML 문서의 전송 크기(byte) */
  htmlBytes: number;
  /** [data-mark] 요소가 DOM에 도착한 시각과 상호작용 가능 시각 */
  marks: Record<string, number>;
}

/** 데모 페이지의 성능 지표를 모아 부모 창(글 안의 iframe 틀)으로 보낸다 */
export function PerfReporter() {
  useEffect(() => {
    let lcp: number | null = null;
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      lcp = Math.round(entries[entries.length - 1].startTime);
    });
    try {
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {
      // LCP를 지원하지 않는 브라우저
    }

    const report = () => {
      const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      const metrics: DemoMetrics = {
        type: "rendering-demo-metrics",
        ttfb: Math.round(navigation?.responseStart ?? 0),
        fcp: fcp ? Math.round(fcp.startTime) : null,
        lcp,
        htmlBytes: navigation?.transferSize ?? 0,
        marks: { ...window.__marks },
      };
      window.parent.postMessage(metrics, window.location.origin);
    };

    const timer = setInterval(report, 250);
    return () => {
      clearInterval(timer);
      lcpObserver.disconnect();
    };
  }, []);

  return null;
}
