"use client";

import { useState } from "react";
import { searchProducts as rawSearch } from "./search-api";
import { countedSearch, useStaleProbe } from "./lab-stats";
import { SearchView } from "./search-view";

// 데모에서 요청 수를 세기 위해 감싼 함수. 코드 발췌에서는 searchProducts로 쓴다.
const searchProducts = countedSearch("bad") as typeof rawSearch;

interface Shown {
  query: string;
  items: string[];
}

/** 헤더 검색: 로직이 이 컴포넌트 안에 있다 */
export function HeaderSearchBad() {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<Shown | null>(null);

  const onChange = (next: string) => {
    setQuery(next);
    if (next === "") return setShown(null);
    // 입력마다 요청하고, 응답이 오는 순서대로 덮어쓴다
    searchProducts(next).then((items) => setShown({ query: next, items }));
  };

  useStaleProbe("bad", "header", query, shown, shown?.query ?? "");
  return <SearchView label="헤더 검색" name="header" variant="bad" query={query} onChange={onChange} items={shown?.items ?? []} resultQuery={shown?.query ?? ""} />;
}

/** 사이드바 검색: 위 컴포넌트에서 복사해 온 같은 로직 */
export function SidebarSearchBad() {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<Shown | null>(null);

  const onChange = (next: string) => {
    setQuery(next);
    if (next === "") return setShown(null);
    // 입력마다 요청하고, 응답이 오는 순서대로 덮어쓴다
    searchProducts(next).then((items) => setShown({ query: next, items }));
  };

  useStaleProbe("bad", "sidebar", query, shown, shown?.query ?? "");
  return <SearchView label="사이드바 검색" name="sidebar" variant="bad" query={query} onChange={onChange} items={shown?.items ?? []} resultQuery={shown?.query ?? ""} />;
}
