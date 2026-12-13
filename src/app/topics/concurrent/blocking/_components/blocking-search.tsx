"use client";

import { useState } from "react";
import { HeavyList } from "../../_components/heavy-list";
import { InputMetrics } from "../../_components/input-metrics";

// 동시성 기능 미사용: input과 HeavyList가 같은 query 상태를 바라본다.
// 키를 누를 때마다 HeavyList 렌더링(약 250ms)이 끝나야 input도 갱신된다.
export function BlockingSearch() {
  const [query, setQuery] = useState("");

  return (
    <div className="space-y-4">
      <InputMetrics />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="빠르게 타이핑해 보세요"
        className="w-full rounded-md border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
        <HeavyList query={query} />
      </div>
    </div>
  );
}
