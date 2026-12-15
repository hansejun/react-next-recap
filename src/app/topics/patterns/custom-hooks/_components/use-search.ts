"use client";

import { useEffect, useState } from "react";
import { searchProducts } from "./search-api";

/** 값이 delay 동안 바뀌지 않았을 때만 따라 바뀌는 값 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const EMPTY: string[] = [];

/** 검색: 디바운스 + 이전 요청 취소. search는 테스트·측정을 위해 바꿔 끼울 수 있다. */
export function useSearch(query: string, search = searchProducts) {
  const debounced = useDebouncedValue(query, 300);
  const [result, setResult] = useState<{ query: string; items: string[] } | null>(null);

  useEffect(() => {
    if (debounced === "") return;
    const controller = new AbortController();
    search(debounced, controller.signal)
      .then((items) => setResult({ query: debounced, items }))
      // 취소된 요청의 AbortError는 무시한다
      .catch(() => {});
    // 검색어가 바뀌거나 언마운트되면 진행 중인 요청을 취소한다
    return () => controller.abort();
  }, [debounced, search]);

  const items = query === "" ? EMPTY : (result?.items ?? EMPTY);
  const resultQuery = query === "" ? "" : (result?.query ?? "");
  return { items, resultQuery, isPending: query !== "" && resultQuery !== query };
}
