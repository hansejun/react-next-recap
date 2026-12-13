"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Dashboard } from "./dashboard";
import { DashboardMetrics } from "./dashboard-metrics";
import { resetDashboardStats } from "./dashboard-stats";

/**
 * 대시보드를 별도의 React 루트에 마운트한다.
 *
 * 잡히지 않은 렌더링 에러는 그 에러가 속한 "루트 전체"를 언마운트시킨다.
 * 데모를 글과 같은 루트에 두면 글까지 함께 사라지므로, 실제 앱 하나를 흉내 내는 독립된 루트를 만든다.
 */
function DashboardRoot({ withBoundary }: { withBoundary: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [crashed, setCrashed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const host = document.createElement("div");
    container.appendChild(host);
    const root = createRoot(host, {
      // 어떤 에러 바운더리도 잡지 못한 에러가 루트까지 올라오면 호출된다
      onUncaughtError: (error) => {
        console.error("[잡히지 않은 에러]", error);
        setCrashed(true);
      },
    });
    root.render(<Dashboard withBoundary={withBoundary} />);

    return () => {
      // 렌더링 도중 동기적으로 언마운트할 수 없으므로 다음 틱으로 미룬다
      setTimeout(() => {
        root.unmount();
        host.remove();
      });
    };
  }, [withBoundary]);

  return (
    <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
      <div ref={containerRef} data-app-root className="min-h-64" />
      {crashed && (
        <p data-crashed className="border-t border-neutral-200 p-3 text-xs text-rose-600 dark:border-neutral-800 dark:text-rose-400">
          잡히지 않은 에러로 앱 루트 전체가 언마운트됐다. 위 영역이 이 앱의 화면 전부다.
        </p>
      )}
    </div>
  );
}

export function DashboardApp({ withBoundary }: { withBoundary: boolean }) {
  // key를 바꿔 루트를 새로 만든다 = 브라우저 새로고침을 흉내 낸다
  const [reloadKey, setReloadKey] = useState(0);
  // 데모가 처음 그려질 때 지표를 초기화한다 (자식의 첫 요청보다 먼저 실행되어야 해서 effect가 아닌 초기화 함수에서 한다)
  useState(resetDashboardStats);

  return (
    <div className="space-y-3">
      <DashboardMetrics />
      <DashboardRoot key={reloadKey} withBoundary={withBoundary} />
      <button
        type="button"
        onClick={() => setReloadKey((key) => key + 1)}
        className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        앱 새로고침 (처음 상태로)
      </button>
    </div>
  );
}
