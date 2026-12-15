"use client";

import { useCallback, useState } from "react";
import { Term } from "@/components/term";
import { LogPanel, type LogEntry } from "./log-panel";
import { METRIC } from "./metrics";
import { LogContext, withImpressionLog, type LogType } from "./with-impression-log";

const PRODUCTS = [
  { id: "1", name: "무선 키보드", price: "59,000원" },
  { id: "2", name: "기계식 마우스", price: "42,000원" },
  { id: "3", name: "모니터 받침대", price: "28,000원" },
];

// 원본 컴포넌트는 로깅을 전혀 모른다
function ProductCard({ name, price }: { name: string; price: string }) {
  return (
    <div className="flex h-28 flex-col justify-between rounded border border-neutral-300 p-3 dark:border-neutral-700">
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-neutral-500">{price}</p>
      </div>
      <button type="button" className="self-start rounded border border-neutral-300 px-2 py-0.5 text-xs dark:border-neutral-700">
        담기
      </button>
    </div>
  );
}

// 모듈 최상위에서 한 번만 감싼다
const TrackedProductCard = withImpressionLog(ProductCard, { name: "ProductCard" });

/** 카드가 50% 이상 보이면 한 번만 노출을 기록하고, 클릭도 기록한다 */
export function ImpressionDemo() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const log = useCallback((type: LogType, text: string, meta?: string) => {
    setEntries((prev) => [...prev, { id: prev.length + 1, type, text, meta }]);
  }, []);
  const impressions = entries.filter((e) => e.type === "impression").length;

  return (
    <LogContext.Provider value={log}>
      <div className="space-y-3">
        <p className="text-xs text-neutral-500">
          아래 영역을 스크롤해 카드를 지나가 보자. 위로 되돌아와도{" "}
          <Term description={METRIC.impressions.description}>{METRIC.impressions.name}</Term>는 늘지 않는다:{" "}
          <span data-stat="impressions" className="font-mono tabular-nums text-foreground">
            {impressions}
          </span>
        </p>
        <div
          data-scroll="impression"
          className="h-44 space-y-3 overflow-auto rounded border border-neutral-200 p-2 dark:border-neutral-800"
        >
          {PRODUCTS.map((product) => (
            <TrackedProductCard key={product.id} logId={product.id} name={product.name} price={product.price} />
          ))}
        </div>
        <LogPanel entries={entries} onClear={() => setEntries([])} />
      </div>
    </LogContext.Provider>
  );
}
