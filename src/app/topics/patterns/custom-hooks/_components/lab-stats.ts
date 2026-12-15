"use client";

import { useEffect, useRef } from "react";
import { searchProducts } from "./search-api";

export type Variant = "bad" | "good";

// 측정용 카운터. 렌더 중에는 읽거나 쓰지 않고, 이벤트·effect·콜백에서만 변경한다.
export const stats: Record<Variant, { requests: number; stale: number; finalMatch: Record<string, boolean> }> = {
  bad: { requests: 0, stale: 0, finalMatch: {} },
  good: { requests: 0, stale: 0, finalMatch: {} },
};

export function resetStats(variant: Variant) {
  stats[variant] = { requests: 0, stale: 0, finalMatch: {} };
}

/** 요청 수를 세는 searchProducts */
export function countedSearch(variant: Variant) {
  return (query: string, signal?: AbortSignal) => {
    stats[variant].requests += 1;
    return searchProducts(query, signal);
  };
}

/**
 * 화면에 새 결과가 반영될 때, 그 결과의 검색어가 입력창의 현재 검색어와 다르면 stale로 센다.
 * (측정용 코드. 컴포넌트의 로직과는 무관하다.)
 */
export function useStaleProbe(variant: Variant, name: string, query: string, shown: object | null, resultQuery: string) {
  const last = useRef<object | null>(null);
  useEffect(() => {
    if (shown && shown !== last.current && resultQuery !== query) stats[variant].stale += 1;
    last.current = shown;
    stats[variant].finalMatch[name] = resultQuery === query;
  });
}
