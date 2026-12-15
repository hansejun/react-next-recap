"use client";

import { useState } from "react";

// 값을 React가 관리하지 않는 입력창. 하이드레이션 전에 친 글자는 DOM에만 있다.
export function SearchInput() {
  const [changes, setChanges] = useState(0);

  return (
    <div data-probe="search" className="space-y-1">
      <input
        id="q"
        placeholder="검색어를 입력하세요"
        onChange={() => setChanges((n) => n + 1)}
        className="w-full rounded border border-neutral-300 px-2 py-1.5"
      />
      <p className="text-xs text-neutral-500">React가 받은 입력 이벤트: {changes}회</p>
    </div>
  );
}
