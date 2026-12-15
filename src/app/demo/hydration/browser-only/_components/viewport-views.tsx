"use client";

import { useSyncExternalStore } from "react";

function subscribeResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function View({ width, online }: { width: number; online: boolean }) {
  return (
    <div className="space-y-1 rounded-md border border-neutral-300 bg-neutral-100 p-3">
      <p>
        화면 너비 <span className="font-mono">{width}px</span> ({width < 640 ? "모바일" : "데스크톱"} 배치)
      </p>
      <p>
        네트워크 <span className="font-mono">{online ? "온라인" : "오프라인"}</span>
      </p>
    </div>
  );
}

/** 개선 전: 렌더 중에 window.innerWidth, navigator.onLine을 읽는다. 서버는 1024, true로 그린다. */
export function ViewportBad() {
  const width = typeof window === "undefined" ? 1024 : window.innerWidth; // [!code highlight]
  const online = typeof window === "undefined" ? true : navigator.onLine;
  return <View width={width} online={online} />;
}

/** 해결: useSyncExternalStore. 하이드레이션은 getServerSnapshot 값으로 시작하고, 곧바로 실제 값으로 갱신한다. */
export function ViewportGood() {
  const width = useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1024); // [!code highlight]
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  return <View width={width} online={online} />;
}
