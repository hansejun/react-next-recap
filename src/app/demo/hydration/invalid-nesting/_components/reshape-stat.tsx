"use client";

import { useSyncExternalStore } from "react";

declare global {
  interface Window {
    __reshaped?: number;
  }
}

const subscribe = () => () => {};

/** 인라인 스크립트가 하이드레이션 전에 센 값을 하이드레이션 뒤에 data-stat으로 보여 준다 */
export function ReshapeStat() {
  // 서버와 하이드레이션 때는 빈 값, 그 뒤에 브라우저 값으로 다시 그린다
  const value = useSyncExternalStore(
    subscribe,
    () => window.__reshaped ?? null,
    () => null,
  );
  return (
    <div hidden data-stat="reshaped">
      {value == null ? "" : `${value}개`}
    </div>
  );
}
