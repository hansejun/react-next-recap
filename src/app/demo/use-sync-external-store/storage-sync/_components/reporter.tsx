"use client";

import { useEffect } from "react";

export interface StorageDemoMetrics {
  type: "storage-demo-metrics";
  /** 하이드레이션 오류 수 */
  errors: number;
  /** data-stat 요소의 텍스트 */
  stats: Record<string, string>;
}

/** 데모 페이지의 상태를 부모 창(글 안의 iframe 틀)으로 보낸다 */
export function Reporter() {
  useEffect(() => {
    const report = () => {
      const stats: Record<string, string> = {};
      document.querySelectorAll<HTMLElement>("[data-stat]").forEach((el) => {
        stats[el.dataset.stat!] = el.textContent ?? "";
      });
      const metrics: StorageDemoMetrics = {
        type: "storage-demo-metrics",
        errors: window.__storageDemo?.errors.length ?? 0,
        stats,
      };
      window.parent.postMessage(metrics, window.location.origin);
    };
    report();
    const timer = setInterval(report, 250);
    return () => clearInterval(timer);
  }, []);

  return null;
}
