"use client";

import { useState } from "react";
import { countedSearch, useStaleProbe } from "./lab-stats";
import { SearchView } from "./search-view";
import { useSearch } from "./use-search";

// 데모에서 요청 수를 세기 위해 감싼 함수 (바깥에 한 번만 만들어 참조를 유지한다)
const search = countedSearch("good");

/** 헤더 검색: 로직은 useSearch에 있다 */
export function HeaderSearchGood() {
  const [query, setQuery] = useState("");
  const { items, resultQuery } = useSearch(query, search);
  useStaleProbe("good", "header", query, items, resultQuery);
  return <SearchView label="헤더 검색" name="header" variant="good" query={query} onChange={setQuery} items={items} resultQuery={resultQuery} />;
}

/** 사이드바 검색: 같은 훅, 독립된 state */
export function SidebarSearchGood() {
  const [query, setQuery] = useState("");
  const { items, resultQuery } = useSearch(query, search);
  useStaleProbe("good", "sidebar", query, items, resultQuery);
  return <SearchView label="사이드바 검색" name="sidebar" variant="good" query={query} onChange={setQuery} items={items} resultQuery={resultQuery} />;
}
