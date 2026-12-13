"use client";

import { useDeferredValue, useState } from "react";
import { HeavyList } from "../../_components/heavy-list";
import { InputMetrics } from "../../_components/input-metrics";

// 동시성 기능 사용: query 변경에 대한 HeavyList 렌더링의 우선순위를 낮춘다.
export function DeferredSearch() {
  const [query, setQuery] = useState("");
  // 1) 긴급 렌더링: query만 새 값, deferredQuery는 이전 값 유지 → input이 즉시 갱신됨
  // 2) 백그라운드 렌더링: deferredQuery를 새 값으로 다시 렌더링 (중간에 새 입력이 오면 중단·폐기)
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  return (
    <div className="space-y-4">
      <InputMetrics />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="빠르게 타이핑해 보세요"
        className="w-full rounded-md border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <dl className="grid grid-cols-2 gap-2 font-mono text-xs text-neutral-500">
        <div>
          query: <span className="text-foreground">&quot;{query}&quot;</span>
        </div>
        <div>
          deferredQuery: <span className="text-foreground">&quot;{deferredQuery}&quot;</span>
        </div>
      </dl>
      <div
        className={`rounded-md border border-neutral-200 transition-opacity dark:border-neutral-800 ${
          isStale ? "opacity-50" : ""
        }`}
      >
        {/* HeavyList는 memo 되어 있어 긴급 렌더링에서는 이전 deferredQuery로 건너뛴다 */}
        <HeavyList query={deferredQuery} />
      </div>
    </div>
  );
}
