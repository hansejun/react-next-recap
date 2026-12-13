"use client";

import { useEffect, useState } from "react";
import { Term } from "@/components/term";
import { dashboardStats } from "./dashboard-stats";
import { METRIC } from "./metric-definitions";

const KEYS = ["aliveWidgets", "domNodes", "memoLength", "reports", "requests"] as const;
type Key = (typeof KEYS)[number];

const EMPTY: Record<Key, number> = { aliveWidgets: 0, domNodes: 0, memoLength: 0, reports: 0, requests: 0 };
const WIDGET_COUNT = 3;

/**
 * 대시보드 데모의 실시간 지표 패널.
 * 앱 루트([data-app-root])의 DOM과 dashboardStats 카운터를 주기적으로 읽어 표시한다.
 */
export function DashboardMetrics() {
  const [values, setValues] = useState(EMPTY);

  useEffect(() => {
    const timer = setInterval(() => {
      const root = document.querySelector("[data-app-root]");
      setValues({
        aliveWidgets: root?.querySelectorAll("[data-widget]").length ?? 0,
        domNodes: root?.querySelectorAll("*").length ?? 0,
        memoLength: root?.querySelector<HTMLTextAreaElement>("[data-memo]")?.value.length ?? 0,
        reports: dashboardStats.reports,
        requests: dashboardStats.requests,
      });
    }, 250);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="mb-2 text-xs text-neutral-500">실시간 지표</p>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {KEYS.map((key) => (
          <div key={key}>
            <dt className="text-xs text-neutral-500">
              <Term description={METRIC[key].description}>{METRIC[key].name}</Term>
            </dt>
            <dd data-metric={key} className="font-mono text-lg tabular-nums">
              {values[key].toLocaleString()}
              {key === "aliveWidgets" && <span className="text-sm text-neutral-400"> / {WIDGET_COUNT}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
