"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { Dashboard } from "./dashboard";
import { DashboardMetrics } from "./dashboard-metrics";
import { resetDashboardStats } from "./dashboard-stats";

/**
 * 대시보드를 별도의 React 루트에 마운트한다.
 *
 * 잡히지 않은 렌더링 에러는 그 에러가 속한 "루트 전체"를 언마운트시킨다.
 * 데모를 글과 같은 루트에 두면 글까지 함께 사라지므로, 실제 앱 하나를 흉내 내는 독립된 루트를 만든다.
 */
function DashboardRoot({ withBoundary, onCrash }: { withBoundary: boolean; onCrash: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const host = document.createElement("div");
    container.appendChild(host);
    const root = createRoot(host, {
      // 어떤 에러 바운더리도 잡지 못한 에러가 루트까지 올라오면 호출된다
      onUncaughtError: (error) => {
        console.error("[잡히지 않은 에러]", error);
        onCrash();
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
    // onCrash는 부모의 setState라 바뀌지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withBoundary]);

  return (
    <div className="rounded-md border border-neutral-200 dark:border-neutral-800">
      <div ref={containerRef} data-app-root className="min-h-[31.5rem] sm:min-h-[24rem]" />
    </div>
  );
}

/**
 * 방금 일어난 일을 한 문장으로 알린다.
 * 대시보드는 별도의 React 루트에 있으므로 DOM을 주기적으로 읽는다. 읽는 쪽이 따로 있어 대시보드는 다시 렌더되지 않는다.
 */
function DashboardResult({ crashed, withBoundary }: { crashed: boolean; withBoundary: boolean }) {
  const [view, setView] = useState({ fallback: false, memo: 0, broken: false });

  useEffect(() => {
    const timer = setInterval(() => {
      const root = document.querySelector("[data-app-root]");
      setView({
        fallback: !!root?.querySelector("[data-fallback]"),
        memo: root?.querySelector<HTMLTextAreaElement>("[data-memo]")?.value.length ?? 0,
        broken: !!root?.querySelector<HTMLInputElement>("[data-action=break]")?.checked,
      });
    }, 250);
    return () => clearInterval(timer);
  }, []);

  let tone: DemoTone = "neutral";
  let badge = "조작 전";
  let text = withBoundary
    ? "메모에 글을 적고, 깨진 응답을 켠 뒤 추천 글의 새로고침을 눌러 보세요."
    : "메모에 글을 적고, 깨진 응답을 켠 뒤 추천 글의 새로고침을 눌러 보세요. 위젯 하나만 실패하는지 보세요.";
  if (crashed) {
    tone = "bad";
    badge = "앱 전체 사라짐";
    text = "추천 글 하나의 에러로 프로필과 메모를 포함한 앱 전체가 언마운트됐습니다. 적어 둔 메모도 함께 사라졌습니다.";
  } else if (view.fallback) {
    tone = "good";
    badge = "위젯만 폴백";
    text = `추천 글 자리만 폴백 UI로 바뀌었고, 프로필과 메모${view.memo > 0 ? `(${view.memo}자)` : ""}는 그대로입니다.`;
  } else if (view.broken) {
    badge = "깨진 응답 켬";
    text = "이제 추천 글의 새로고침을 눌러 보세요.";
  }

  return (
    <DemoResult className="min-h-[8rem] sm:min-h-[5.5rem]">
      <p data-dashboard-result>
        <span className={`mr-2 rounded px-2 py-0.5 text-xs leading-5 font-medium ${DEMO_TONE[tone].pill}`}>{badge}</span>
        {text}
      </p>
    </DemoResult>
  );
}

export function DashboardApp({ withBoundary }: { withBoundary: boolean }) {
  // key를 바꿔 루트를 새로 만든다 = 브라우저 새로고침을 흉내 낸다
  const [reloadKey, setReloadKey] = useState(0);
  const [crashed, setCrashed] = useState(false);
  // 데모가 처음 그려질 때 지표를 초기화한다 (자식의 첫 요청보다 먼저 실행되어야 해서 effect가 아닌 초기화 함수에서 한다)
  useState(resetDashboardStats);

  return (
    <LiveDemo
      title={withBoundary ? "에러 바운더리로 위젯을 감싼 앱" : "에러 바운더리가 없는 앱"}
      task="메모에 글을 적고 '추천 API가 깨진 응답을 보내게 하기'를 켠 뒤, 추천 글의 새로고침을 눌러 보세요."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            setCrashed(false);
            setReloadKey((key) => key + 1);
          }}
        >
          앱 새로고침 (처음 상태로)
        </DemoButton>
      }
    >
      <DashboardRoot key={reloadKey} withBoundary={withBoundary} onCrash={() => setCrashed(true)} />
      <DashboardResult crashed={crashed} withBoundary={withBoundary} />
      <DashboardMetrics />
    </LiveDemo>
  );
}
