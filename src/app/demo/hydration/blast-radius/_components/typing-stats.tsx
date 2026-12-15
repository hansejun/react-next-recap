"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    __typed?: number;
    __maxLong?: number;
  }
}

// 친 글자 수(인라인 스크립트가 센 값)와 지금 입력창에 남은 글자 수를 비교한다.
export function TypingStats() {
  const [stats, setStats] = useState({ typed: 0, kept: 0, longTask: 0 });

  useEffect(() => {
    const read = () => {
      const input = document.getElementById("q") as HTMLInputElement | null;
      setStats({
        typed: window.__typed ?? 0,
        kept: input?.value.length ?? 0,
        longTask: window.__maxLong ?? 0,
      });
    };
    read();
    const timer = setInterval(read, 100);
    return () => clearInterval(timer);
  }, []);

  return (
    <dl className="grid grid-cols-4 gap-2 rounded bg-neutral-50 p-2 text-xs">
      <div>
        <dt className="text-neutral-500">친 글자</dt>
        <dd data-stat="typed">{stats.typed}</dd>
      </div>
      <div>
        <dt className="text-neutral-500">남은 글자</dt>
        <dd data-stat="kept">{stats.kept}</dd>
      </div>
      <div>
        <dt className="text-neutral-500">사라진 글자</dt>
        <dd data-stat="lost">{Math.max(0, stats.typed - stats.kept)}</dd>
      </div>
      <div>
        <dt className="text-neutral-500">최장 Long Task</dt>
        <dd data-stat="longTask">{stats.longTask}ms</dd>
      </div>
    </dl>
  );
}
