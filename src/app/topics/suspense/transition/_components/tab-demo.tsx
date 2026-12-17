"use client";

import { Suspense, use, useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { Emph, Hint, ResultLine, StatTiles } from "../../_components/demo-parts";
import { fetchTab, TABS, type TabId } from "./tab-data";

export type TabVariant = "plain" | "transition";

const VARIANT_LABEL: Record<TabVariant, string> = {
  plain: "setTab(id)",
  transition: "startTransition(() => setTab(id))",
};

interface SwitchMetrics {
  /** 이미 보이던 내용이 fallback으로 가려져 있던 시간 */
  hidden: number;
  /** 버튼을 누른 순간부터 새 탭 내용이 보이기까지 */
  show: number;
  /** 전환 중 탭 영역 높이가 바뀐 양의 합 */
  heightChange: number;
}

// 한 번의 탭 전환 동안 일어난 일을 기록한다 (이벤트 핸들러와 effect에서만 변경)
interface Recorder {
  clickedAt: number;
  fallbackShownAt: number | null;
  hidden: number;
  heightChange: number;
}

function TabPanel({ tab, round, onShown }: { tab: TabId; round: number; onShown: () => void }) {
  // 데이터가 올 때까지 가장 가까운 Suspense에 기다림을 맡긴다
  const content = use(fetchTab(tab, round));
  useLayoutEffect(() => onShown(), [onShown, tab]);

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{content.title}</p>
      <ul className="space-y-1 text-sm">
        {content.items.map((item) => (
          <li key={item} className="rounded bg-neutral-50 px-2 py-1.5 dark:bg-neutral-900">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PanelFallback({ onMount }: { onMount: (mounted: boolean) => void }) {
  useLayoutEffect(() => {
    onMount(true);
    return () => onMount(false);
  }, [onMount]);
  return (
    <div className="flex h-20 items-center justify-center text-xs text-neutral-400">
      불러오는 중...
    </div>
  );
}

export function TabDemo({ variant }: { variant: TabVariant }) {
  const [tab, setTab] = useState<TabId>("beans");
  const [round, setRound] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [metrics, setMetrics] = useState<SwitchMetrics | null>(null);
  const recorder = useRef<Recorder | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // clickedAt: 클릭 이벤트가 일어난 시각 (event.timeStamp는 performance.now()와 같은 기준이다)
  const handleSelect = (next: TabId, clickedAt: number) => {
    if (next === tab) return;
    recorder.current = { clickedAt, fallbackShownAt: null, hidden: 0, heightChange: 0 };
    if (variant === "transition") {
      // 트랜지션: 새 탭 데이터가 준비될 때까지 지금 탭 내용을 그대로 둔다
      startTransition(() => setTab(next));
    } else {
      setTab(next);
    }
  };

  const reset = () => {
    recorder.current = null;
    setMetrics(null);
    setTab("beans");
    // 회차를 바꿔 캐시를 비운 것과 같은 상태로 만든다
    setRound((r) => r + 1);
  };

  // 탭 영역의 높이 변화를 기록한다
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    let last = el.offsetHeight;
    const observer = new ResizeObserver(() => {
      const height = el.offsetHeight;
      if (recorder.current) recorder.current.heightChange += Math.abs(height - last);
      last = height;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // fallback이 보였다가 사라진 시간을 기록한다 (ref와 setState만 쓰므로 한 번 만든 함수를 계속 쓴다)
  const onFallback = useCallback((mounted: boolean) => {
    const rec = recorder.current;
    if (!rec) return;
    if (mounted) rec.fallbackShownAt = performance.now();
    else if (rec.fallbackShownAt !== null) {
      rec.hidden += performance.now() - rec.fallbackShownAt;
      rec.fallbackShownAt = null;
    }
  }, []);

  const onShown = useCallback(() => {
    const rec = recorder.current;
    if (!rec) return;
    const shownAt = performance.now();
    // 높이 변화는 ResizeObserver가 이번 프레임의 변화를 알린 뒤(다음 프레임)에 확정한다
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setMetrics({
        hidden: Math.round(rec.hidden),
        show: Math.round(shownAt - rec.clickedAt),
        heightChange: Math.round(rec.heightChange),
      });
      recorder.current = null;
    }));
  }, []);

  return (
    <LiveDemo
      title={VARIANT_LABEL[variant]}
      task="'도구' 탭을 눌러 보세요. 보고 있던 원두 목록이 '불러오는 중...'으로 바뀌어 가려지는지 보세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          처음부터
        </DemoButton>
      }
    >
      <div role="tablist" className="flex min-h-9 gap-1 border-b border-neutral-200 dark:border-neutral-800">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === tab}
            data-tab={`${variant}-${item.id}`}
            onClick={(event) => handleSelect(item.id, event.timeStamp)}
            className={`-mb-px rounded-t px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-foreground ${
              item.id === tab
                ? "border-b-2 border-foreground font-semibold"
                : item.id === "tools" && !metrics
                  ? "border-b-2 border-transparent bg-foreground font-medium text-background"
                  : "border-b-2 border-transparent text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            }`}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto self-center text-sm text-neutral-600 dark:text-neutral-400">
          {isPending ? "새 탭 받는 중..." : ""}
        </span>
      </div>
      <div ref={panelRef} className={`transition-opacity ${isPending ? "opacity-50" : ""}`}>
        <Suspense fallback={<PanelFallback onMount={onFallback} />}>
          <TabPanel tab={tab} round={round} onShown={onShown} />
        </Suspense>
      </div>
      <ResultLine>
        {!metrics ? (
          <Hint>탭을 누르면 보던 내용이 얼마나 가려졌는지, 탭 영역이 얼마나 출렁였는지 여기에 나옵니다.</Hint>
        ) : metrics.hidden > 0 ? (
          <>
            보던 내용이 <Emph tone="bad">{metrics.hidden}ms 동안 &apos;불러오는 중...&apos;에 가려졌고</Emph> 탭 영역의 높이가{" "}
            {metrics.heightChange}px 출렁였습니다.
          </>
        ) : (
          <>
            보던 내용이 <Emph tone="good">가려지지 않고 그대로 있다가</Emph> {metrics.show}ms 만에 새 탭으로 바뀌었습니다. 높이 변화는{" "}
            {metrics.heightChange}px입니다.
          </>
        )}
      </ResultLine>
      <StatTiles
        items={[
          { metric: "hidden", value: metrics && `${metrics.hidden}ms`, attr: { "data-hidden": variant }, tone: metrics ? (metrics.hidden > 0 ? "bad" : "good") : undefined },
          { metric: "heightChange", value: metrics && `${metrics.heightChange}px`, attr: { "data-height": variant }, tone: metrics ? (metrics.heightChange > 0 ? "bad" : "good") : undefined },
          { metric: "tabShow", value: metrics && `${metrics.show}ms`, attr: { "data-show": variant } },
        ]}
      />
    </LiveDemo>
  );
}
