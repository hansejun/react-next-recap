"use client";

import {
  Suspense,
  startTransition,
  use,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { createStore } from "./store";
import { METRIC, VARIANT_LABEL, type TabVariant } from "./metrics";

type TabId = "beans" | "tools" | "reviews";

const TABS: { id: TabId; label: string }[] = [
  { id: "beans", label: "원두" },
  { id: "tools", label: "도구" },
  { id: "reviews", label: "리뷰" },
];

const CONTENT: Record<TabId, string[]> = {
  beans: ["예가체프 G1 · 꽃향, 산미", "콜롬비아 수프리모 · 견과, 단맛", "케냐 AA · 베리, 산미"],
  tools: ["핸드밀 · 세라믹 날", "드리퍼 · 원뿔형 1~2인용", "드립 포트 · 600ml"],
  reviews: ["★★★★★ 산미가 깔끔해요", "★★★★☆ 배송이 빨라요", "★★★★★ 두 번째 구매입니다"],
};

const DELAY_MS = 700;

/** 이미 이행된 Promise. use()는 status를 보고 기다리지 않고 바로 읽는다. */
function fulfilled(value: string[]): Promise<string[]> {
  return Object.assign(Promise.resolve(value), { status: "fulfilled", value });
}

const cache = new Map<string, Promise<string[]>>();

/** 같은 (변형, 탭, 회차)는 같은 Promise를 돌려준다. 첫 탭은 처음부터 준비되어 있다. */
function fetchTab(variant: TabVariant, tab: TabId, round: number): Promise<string[]> {
  const key = `${variant}:${tab}:${round}`;
  let promise = cache.get(key);
  if (!promise) {
    if (tab === "beans") {
      promise = fulfilled(CONTENT[tab]);
    } else {
      const loading = new Promise<string[]>((resolve) => setTimeout(() => resolve(CONTENT[tab]), DELAY_MS));
      loading.then((value) => Object.assign(loading, { status: "fulfilled", value }));
      promise = loading;
    }
    cache.set(key, promise);
  }
  return promise;
}

// 변형별 fallback 재노출 횟수 (이벤트 핸들러·effect에서만 변경한다)
const counters: Record<TabVariant, { fallbacks: number }> = {
  storeTransition: { fallbacks: 0 },
  stateTransition: { fallbacks: 0 },
  storeDeferred: { fallbacks: 0 },
};

// 탭을 눌렀는지 (이벤트 핸들러에서만 변경한다). 결과 표시가 읽는다.
const clicked: Record<TabVariant, boolean> = { storeTransition: false, stateTransition: false, storeDeferred: false };

// 변형마다 선택된 탭을 담는 외부 스토어
const stores = {
  storeTransition: createStore<TabId>("beans"),
  stateTransition: createStore<TabId>("beans"),
  storeDeferred: createStore<TabId>("beans"),
};

function Panel({ variant, tab, round }: { variant: TabVariant; tab: TabId; round: number }) {
  // 데이터가 올 때까지 가장 가까운 Suspense에 기다림을 맡긴다
  const items = use(fetchTab(variant, tab, round));
  return (
    <ul className="space-y-1 text-sm">
      {items.map((item) => (
        <li key={item} className="rounded bg-neutral-50 px-2 py-1.5 dark:bg-neutral-900">
          {item}
        </li>
      ))}
    </ul>
  );
}

function PanelFallback({ variant }: { variant: TabVariant }) {
  // fallback이 화면에 나타날 때마다 센다
  useLayoutEffect(() => {
    counters[variant].fallbacks += 1;
  }, [variant]);
  return <div className="flex h-[108px] items-center justify-center text-sm text-neutral-600 dark:text-neutral-400">불러오는 중...</div>;
}

function TabBar({
  variant,
  current,
  onSelect,
}: {
  variant: TabVariant;
  current: TabId;
  onSelect: (next: TabId) => void;
}) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-neutral-200 dark:border-neutral-800">
      {TABS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === current}
          data-action={`tab-${variant}-${item.id}`}
          onClick={() => {
            if (item.id === current) return;
            // 이번 전환에서 다시 보인 fallback만 세도록 비운다
            counters[variant].fallbacks = 0;
            clicked[variant] = true;
            onSelect(item.id);
          }}
          className={`-mb-px border-b-2 px-3 py-1.5 text-sm ${
            item.id === current ? "border-foreground font-semibold" : "border-transparent text-neutral-600 dark:text-neutral-400"
          }`}
        >
          {item.label}
          {item.id === "tools" && current === "beans" && (
            <span className="ml-1.5 rounded bg-foreground px-1.5 py-0.5 text-xs text-background">눌러 보기</span>
          )}
        </button>
      ))}
    </div>
  );
}

// (a) 스토어의 탭 값을 읽고, 바꿀 때 startTransition으로 감싼다
function StoreTransitionTabs({ round }: { round: number }) {
  const store = stores.storeTransition;
  const tab = useSyncExternalStore(store.subscribe, store.get, store.get);
  return (
    <>
      <TabBar variant="storeTransition" current={tab} onSelect={(next) => startTransition(() => store.set(next))} />
      <Suspense fallback={<PanelFallback variant="storeTransition" />}>
        <Panel variant="storeTransition" tab={tab} round={round} />
      </Suspense>
    </>
  );
}

// (b) React state의 탭 값을 읽고, 바꿀 때 startTransition으로 감싼다
function StateTransitionTabs({ round }: { round: number }) {
  const [tab, setTab] = useState<TabId>("beans");
  return (
    <>
      <TabBar variant="stateTransition" current={tab} onSelect={(next) => startTransition(() => setTab(next))} />
      <Suspense fallback={<PanelFallback variant="stateTransition" />}>
        <Panel variant="stateTransition" tab={tab} round={round} />
      </Suspense>
    </>
  );
}

// (c) 스토어의 탭 값을 읽되, suspend하는 패널에는 지연된 사본을 준다
function StoreDeferredTabs({ round }: { round: number }) {
  const store = stores.storeDeferred;
  const tab = useSyncExternalStore(store.subscribe, store.get, store.get);
  const deferredTab = useDeferredValue(tab);
  return (
    <>
      <TabBar variant="storeDeferred" current={tab} onSelect={(next) => store.set(next)} />
      <div className={tab !== deferredTab ? "opacity-50" : ""}>
        <Suspense fallback={<PanelFallback variant="storeDeferred" />}>
          <Panel variant="storeDeferred" tab={deferredTab} round={round} />
        </Suspense>
      </div>
    </>
  );
}

const TABS_BY_VARIANT: Record<TabVariant, (props: { round: number }) => React.JSX.Element> = {
  storeTransition: StoreTransitionTabs,
  stateTransition: StateTransitionTabs,
  storeDeferred: StoreDeferredTabs,
};

/** 측정 대상과 형제로 두어, 폴링 state가 측정 대상의 렌더에 영향을 주지 않게 한다. */
function Stats({ variant }: { variant: TabVariant }) {
  const [state, setState] = useState({ fallbacks: 0, clicked: false });
  useEffect(() => {
    const id = setInterval(
      () =>
        setState((prev) =>
          prev.fallbacks === counters[variant].fallbacks && prev.clicked === clicked[variant]
            ? prev
            : { fallbacks: counters[variant].fallbacks, clicked: clicked[variant] },
        ),
      150,
    );
    return () => clearInterval(id);
  }, [variant]);

  const num = "mx-0.5 font-mono text-xl font-semibold tabular-nums";
  return (
    <>
      <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
        {!state.clicked ? (
          <span className="text-neutral-600 dark:text-neutral-400">
            &quot;도구&quot; 탭을 눌러 보세요. 이전 내용이 남는지, &quot;불러오는 중...&quot;으로 바뀌는지 여기에 알려 줍니다.
          </span>
        ) : state.fallbacks > 0 ? (
          <>
            <span className="font-semibold text-rose-700 dark:text-rose-300">이전 내용이 사라지고 &quot;불러오는 중...&quot;이 나왔습니다.</span>{" "}
            <span className="whitespace-nowrap">
              fallback<span className={num}>{state.fallbacks}</span>회
            </span>
          </>
        ) : (
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
            이전 내용이 유지된 채 새 내용을 기다렸습니다. fallback 0회
          </span>
        )}
      </DemoResult>
      <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          <Term description={METRIC.fallbacks.description}>{METRIC.fallbacks.name}</Term>
        </p>
        <p data-stat={`fallbacks-${variant}`} className="font-mono text-sm tabular-nums">
          {state.fallbacks}회
        </p>
      </div>
    </>
  );
}

export function SuspenseDemo({ variant }: { variant: TabVariant }) {
  // 회차를 바꿔 캐시를 비운 것과 같은 상태로 만들고, 탭 컴포넌트를 새로 마운트한다
  const [round, setRound] = useState(1);
  const Tabs = TABS_BY_VARIANT[variant];

  // 페이지를 떠나도 모듈 스토어에 값이 남지 않게 비운다
  useEffect(() => () => stores[variant].set("beans"), [variant]);

  const reset = () => {
    counters[variant].fallbacks = 0;
    clicked[variant] = false;
    stores[variant].set("beans");
    setRound((r) => r + 1);
  };

  return (
    <LiveDemo
      title={`탭 전환: ${VARIANT_LABEL[variant]}`}
      task="'도구' 탭을 눌러 보세요. 이미 보이던 '원두' 내용이 남는지 보세요."
      action={
        <DemoButton variant="quiet" data-action={`reset-${variant}`} onClick={reset}>
          처음부터
        </DemoButton>
      }
    >
      <div className="space-y-3">
        <Tabs key={round} round={round} />
      </div>
      <Stats variant={variant} />
    </LiveDemo>
  );
}
