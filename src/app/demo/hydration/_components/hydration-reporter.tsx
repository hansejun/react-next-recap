"use client";

import { useEffect } from "react";

export interface HydrationDemoMetrics {
  type: "hydration-demo-metrics";
  /** 하이드레이션 오류 수 */
  errors: number;
  /** 첫 번째 오류 메시지 (앞부분만) */
  firstError: string | null;
  /** [data-probe] 영역에서 버려진 서버 요소 수 */
  discardedNodes: number;
  /** 통째로 버려진 [data-probe] 영역 이름 */
  discarded: string[];
  /** 레이아웃의 마지막 컴포넌트가 하이드레이션된 시각(ms, 페이지 시작 기준) */
  hydratedAt: number;
  /** 데모가 따로 남기는 값 (data-stat 요소의 텍스트) */
  stats: Record<string, string>;
}

/**
 * 데모 페이지의 하이드레이션 결과를 부모 창(글 안의 iframe 틀)으로 보낸다.
 * 레이아웃의 마지막 자식이라 이 effect가 실행되면 그 앞의 내용은 하이드레이션이 끝난 상태다.
 */
export function HydrationReporter() {
  useEffect(() => {
    const hydratedAt = Math.round(performance.now());
    // 하이드레이션 직후의 정리 작업(불일치 복구 렌더)까지 기다렸다가 기록을 멈춘다.
    // 느린 기기에서는 경계 단위 복구 렌더가 늦게 끝나므로 넉넉히 기다린다.
    const stop = setTimeout(() => {
      if (window.__hyd) window.__hyd.done = true;
    }, 2000);

    const report = () => {
      const h = window.__hyd;
      const stats: Record<string, string> = {};
      document.querySelectorAll<HTMLElement>("[data-stat]").forEach((el) => {
        stats[el.dataset.stat!] = el.textContent ?? "";
      });
      const metrics: HydrationDemoMetrics = {
        type: "hydration-demo-metrics",
        errors: h?.errors.length ?? 0,
        firstError: h?.errors[0] ?? null,
        discardedNodes: h?.discardedNodes ?? 0,
        discarded: h ? [...new Set(h.discarded)] : [],
        hydratedAt,
        stats,
      };
      window.parent.postMessage(metrics, window.location.origin);
    };

    report();
    const timer = setInterval(report, 250);
    return () => {
      clearTimeout(stop);
      clearInterval(timer);
    };
  }, []);

  return null;
}
