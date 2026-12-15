"use client";

import { useSyncExternalStore } from "react";

// 헤더 구석의 작은 글자. 서버에는 window가 없으므로 서버 HTML과 브라우저 첫 렌더가 달라진다.
// (불일치의 원인 자체는 09.2 browser-only 글에서 다룬다)
export function MismatchBadge() {
  return (
    <span data-probe="badge" data-stat="badge" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
      {typeof window === "undefined" ? "서버" : "브라우저"}
    </span>
  );
}

// 불일치를 그대로 두고 경고만 끈 것. 이 요소 한 단계의 텍스트·속성만 무시하고 서버 값이 남는다.
export function SuppressedBadge() {
  return (
    <span
      data-probe="badge"
      data-stat="badge"
      suppressHydrationWarning
      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs"
    >
      {typeof window === "undefined" ? "서버" : "브라우저"}
    </span>
  );
}

const subscribe = () => () => {};

// 불일치 제거: 서버·하이드레이션 중에는 서버 값, 하이드레이션이 끝난 뒤에 브라우저 값
export function FixedBadge() {
  const label = useSyncExternalStore(
    subscribe,
    () => "브라우저",
    () => "서버",
  );
  return (
    <span data-probe="badge" data-stat="badge" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
      {label}
    </span>
  );
}
