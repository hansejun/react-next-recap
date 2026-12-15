"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    __flash?: { saved: string; matchedAt: number | null; fcp: number | null };
    __cardCommits?: number;
  }
}

/** 측정값을 data-stat으로 노출한다. 글 쪽 패널(DemoFrame)과 측정 스크립트가 이 텍스트를 읽는다. */
export function FlashStat() {
  const [flash, setFlash] = useState("측정 중");
  const [commits, setCommits] = useState("측정 중");

  useEffect(() => {
    const timer = setInterval(() => {
      const f = window.__flash;
      if (f && f.matchedAt !== null && f.fcp !== null) {
        setFlash(`${Math.max(0, Math.round(f.matchedAt - f.fcp))}ms`);
      }
      setCommits(String(window.__cardCommits ?? 0));
    }, 100);
    return () => clearInterval(timer);
  }, []);

  return (
    <p className="text-xs text-neutral-500">
      첫 페인트 후 테마가 맞춰지기까지 <span data-stat="flash" className="font-mono">{flash}</span> · 카드 커밋{" "}
      <span data-stat="commits" className="font-mono">{commits}</span>회
    </p>
  );
}
