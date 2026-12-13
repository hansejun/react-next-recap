"use client";

import { useEffect, useState } from "react";
import { Term } from "@/components/term";
import { feedStats } from "./feed-stats";
import { METRIC } from "./metric-definitions";

const KEYS = ["loaded", "domNodes", "cardRenders", "triggerCalls", "requests", "duplicates"] as const;
type Key = (typeof KEYS)[number];

const EMPTY: Record<Key, number> = {
  loaded: 0,
  domNodes: 0,
  cardRenders: 0,
  triggerCalls: 0,
  requests: 0,
  duplicates: 0,
};

/**
 * 무한 스크롤 데모의 실시간 지표 패널.
 * 데모가 feedStats에 기록한 카운터와 스크롤 영역([data-feed-scroll])의 DOM 노드 수를 주기적으로 읽어 표시한다.
 */
export function FeedMetrics() {
  const [values, setValues] = useState(EMPTY);

  useEffect(() => {
    const timer = setInterval(() => {
      const scrollArea = document.querySelector("[data-feed-scroll]");
      setValues({
        loaded: feedStats.loaded,
        domNodes: scrollArea ? scrollArea.querySelectorAll("*").length : 0,
        cardRenders: feedStats.cardRenders,
        triggerCalls: feedStats.triggerCalls,
        requests: feedStats.requests,
        duplicates: feedStats.duplicates,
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
            <dd
              data-metric={key}
              className={`font-mono text-lg tabular-nums ${
                key === "duplicates" && values[key] > 0 ? "text-rose-600 dark:text-rose-400" : ""
              }`}
            >
              {values[key].toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
