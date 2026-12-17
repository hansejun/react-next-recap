"use client";

import { useState } from "react";
import { LiveDemo } from "@/components/live-demo";
import { HeavyList } from "../../_components/heavy-list";
import { InputMetrics } from "../../_components/input-metrics";

// 동시성 기능 미사용: input과 HeavyList가 같은 query 상태를 바라본다.
// 키를 누를 때마다 HeavyList 렌더링(약 250ms)이 끝나야 input도 갱신된다.
export function BlockingSearch() {
  const [query, setQuery] = useState("");

  return (
    <LiveDemo
      title="동시성 기능 없이"
      task="입력창에 'abcdef'를 빠르게 타이핑해 보세요. 글자가 손가락을 따라오는지 보세요."
    >
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="빠르게 타이핑해 보세요"
        aria-label="검색어"
        className="h-10 w-full rounded-md border-2 border-foreground bg-transparent px-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      />
      <div className="h-64 overflow-y-auto rounded-md border border-neutral-300 dark:border-neutral-700">
        <HeavyList query={query} />
      </div>
      <InputMetrics />
    </LiveDemo>
  );
}
