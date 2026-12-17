"use client";

import {
  memo,
  startTransition,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { createStore } from "./store";
import { METRIC, VARIANT_LABEL, type InputVariant } from "./metrics";

const ROW_COUNT = 150;
const ROWS = Array.from({ length: ROW_COUNT }, (_, i) => `상품 ${i + 1}`);

interface Counter {
  /** 이번 글자의 입력 이벤트 시각 */
  inputAt: number | null;
  /** 이번 글자로 목록이 커밋되기를 기다리는 검색어 */
  pendingQuery: string | null;
  inputMs: number | null;
  listMs: number | null;
  longestTask: number;
}

// 변형별 카운터 (이벤트 핸들러·effect·observer 콜백에서만 변경한다)
const counters: Record<InputVariant, Counter> = {
  storeTransition: { inputAt: null, pendingQuery: null, inputMs: null, listMs: null, longestTask: 0 },
  stateTransition: { inputAt: null, pendingQuery: null, inputMs: null, listMs: null, longestTask: 0 },
  storeDeferred: { inputAt: null, pendingQuery: null, inputMs: null, listMs: null, longestTask: 0 },
};

// 마지막으로 입력이 일어난 변형. Long Task는 이 변형의 것으로 센다.
let activeVariant: InputVariant | null = null;
let observing = false;

function observeLongTasks() {
  if (observing || typeof PerformanceObserver === "undefined") return;
  observing = true;
  new PerformanceObserver((list) => {
    if (!activeVariant) return;
    for (const entry of list.getEntries()) {
      const counter = counters[activeVariant];
      counter.longestTask = Math.max(counter.longestTask, entry.duration);
    }
  }).observe({ type: "longtask", buffered: false });
}

// 변형마다 검색어를 담는 외부 스토어
const stores = {
  storeTransition: createStore(""),
  stateTransition: createStore(""),
  storeDeferred: createStore(""),
};

/** 행 하나의 렌더 비용을 흉내 내는 계산 */
function heavyScore() {
  let sum = 0;
  for (let i = 0; i < 200000; i++) sum += Math.sqrt(i);
  return Math.round(sum);
}

/** 느린 결과 목록. 같은 query면 memo가 렌더를 건너뛴다. */
const Results = memo(function Results({ variant, query }: { variant: InputVariant; query: string }) {
  // 모든 행이 같은 비용을 내도록 일부러 전부 계산한다
  const rows = ROWS.map((name) => ({ name, score: heavyScore() }));

  useLayoutEffect(() => {
    const counter = counters[variant];
    if (counter.pendingQuery !== null && counter.pendingQuery === query) {
      counter.listMs = performance.now() - (counter.inputAt ?? performance.now());
      counter.pendingQuery = null;
    }
  });

  return (
    <ul className="h-32 divide-y divide-neutral-100 overflow-y-auto rounded border border-neutral-200 dark:divide-neutral-900 dark:border-neutral-800">
      {rows.map((row) => (
        <li
          key={row.name}
          data-score={row.score}
          className={`px-3 py-1 text-sm ${query && row.name.includes(query) ? "bg-sky-50 dark:bg-sky-950/40" : ""}`}
        >
          {row.name}
        </li>
      ))}
    </ul>
  );
});

function SearchInput({
  variant,
  value,
  onChange,
}: {
  variant: InputVariant;
  value: string;
  onChange: (next: string) => void;
}) {
  // 입력란이 새 글자로 커밋된 시각을 기록한다
  useLayoutEffect(() => {
    const counter = counters[variant];
    if (counter.inputAt !== null && counter.inputMs === null) {
      counter.inputMs = performance.now() - counter.inputAt;
    }
  });

  return (
    <input
      data-action={`input-${variant}`}
      value={value}
      onChange={(event) => {
        const counter = counters[variant];
        activeVariant = variant;
        counter.inputAt = event.timeStamp;
        counter.pendingQuery = event.target.value;
        counter.inputMs = null;
        counter.listMs = null;
        counter.longestTask = 0;
        onChange(event.target.value);
      }}
      placeholder="검색어 입력"
      aria-label="검색어"
      className="h-10 w-full rounded-md border-2 border-foreground bg-transparent px-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    />
  );
}

// (a) 스토어에 검색어를 두고 setter를 startTransition으로 감싼다
function StoreTransitionSearch() {
  const [draft, setDraft] = useState("");
  const store = stores.storeTransition;
  return (
    <>
      <SearchInput
        variant="storeTransition"
        value={draft}
        onChange={(next) => {
          setDraft(next);
          startTransition(() => store.set(next));
        }}
      />
      <StoreResults />
    </>
  );
}

function StoreResults() {
  const store = stores.storeTransition;
  const query = useSyncExternalStore(store.subscribe, store.get, store.get);
  return <Results variant="storeTransition" query={query} />;
}

// (b) React state에 검색어를 두고 startTransition으로 감싼다
function StateTransitionSearch() {
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchInput
        variant="stateTransition"
        value={draft}
        onChange={(next) => {
          setDraft(next);
          startTransition(() => setQuery(next));
        }}
      />
      <Results variant="stateTransition" query={query} />
    </>
  );
}

// (c) 스토어에 두되, 무거운 목록에는 useDeferredValue로 지연된 사본을 준다
function StoreDeferredSearch() {
  const [draft, setDraft] = useState("");
  const store = stores.storeDeferred;
  return (
    <>
      <SearchInput variant="storeDeferred" value={draft} onChange={(next) => {
        setDraft(next);
        store.set(next);
      }} />
      <DeferredResults />
    </>
  );
}

function DeferredResults() {
  const store = stores.storeDeferred;
  const query = useSyncExternalStore(store.subscribe, store.get, store.get);
  const deferredQuery = useDeferredValue(query);
  return <Results variant="storeDeferred" query={deferredQuery} />;
}

/** 측정 대상과 형제로 두어, 폴링 state가 측정 대상의 렌더에 영향을 주지 않게 한다. */
function Stats({ variant }: { variant: InputVariant }) {
  const [snapshot, setSnapshot] = useState({ inputMs: null as number | null, listMs: null as number | null, longestTask: 0 });

  useEffect(() => {
    observeLongTasks();
    const id = setInterval(() => {
      const { inputMs, listMs, longestTask } = counters[variant];
      setSnapshot((prev) =>
        prev.inputMs === inputMs && prev.listMs === listMs && prev.longestTask === longestTask
          ? prev
          : { inputMs, listMs, longestTask },
      );
    }, 150);
    return () => clearInterval(id);
  }, [variant]);

  const format = (value: number | null) => (value === null ? "-" : `${value.toFixed(1)}ms`);
  // 메인 스레드가 50ms 넘게 막히면(Long Task 기준) 입력란이 멈칫한 것으로 본다
  const stalled = snapshot.inputMs !== null && snapshot.inputMs > 50;
  const num = "mx-0.5 font-mono text-xl font-semibold tabular-nums";

  return (
    <>
      <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
        {snapshot.inputMs === null ? (
          <span className="text-neutral-600 dark:text-neutral-400">
            위 입력란에 글자를 입력해 보세요. 입력란이 얼마나 멈췄는지 여기에 알려 줍니다.
          </span>
        ) : (
          <>
            <span className={stalled ? "font-semibold text-rose-700 dark:text-rose-300" : "font-semibold text-emerald-700 dark:text-emerald-300"}>
              {stalled ? "입력란이 멈칫했습니다." : "입력란이 바로 따라왔습니다."}
            </span>{" "}
            <span className="whitespace-nowrap">
              글자가 보이기까지<span className={num}>{snapshot.inputMs.toFixed(0)}</span>ms
            </span>
            {snapshot.listMs !== null && (
              <>
                {" · "}
                <span className="whitespace-nowrap">
                  목록 반영까지<span className={num}>{snapshot.listMs.toFixed(0)}</span>ms
                </span>
              </>
            )}
          </>
        )}
      </DemoResult>
      <dl className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.inputDelay.description}>{METRIC.inputDelay.name}</Term>
          </dt>
          <dd data-stat={`inputDelay-${variant}`} className="font-mono text-sm tabular-nums">
            {format(snapshot.inputMs)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.listDelay.description}>{METRIC.listDelay.name}</Term>
          </dt>
          <dd data-stat={`listDelay-${variant}`} className="font-mono text-sm tabular-nums">
            {format(snapshot.listMs)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.longTask.description} align="end">
              {METRIC.longTask.name}
            </Term>
          </dt>
          <dd data-stat={`longTask-${variant}`} className="font-mono text-sm tabular-nums">
            {snapshot.longestTask === 0 ? "-" : `${snapshot.longestTask.toFixed(1)}ms`}
          </dd>
        </div>
      </dl>
    </>
  );
}

const SEARCH: Record<InputVariant, () => React.JSX.Element> = {
  storeTransition: StoreTransitionSearch,
  stateTransition: StateTransitionSearch,
  storeDeferred: StoreDeferredSearch,
};

export function InputDemo({ variant }: { variant: InputVariant }) {
  const Search = SEARCH[variant];

  // 페이지를 떠나도 모듈 스토어에 값이 남지 않게 비운다
  useEffect(() => () => stores[variant].set(""), [variant]);

  return (
    <LiveDemo
      title={VARIANT_LABEL[variant]}
      task="검색창에 '상품 12'처럼 글자를 입력해 보세요. 글자가 바로 보이는지, 입력란이 멈칫하는지 보세요."
    >
      <div className="space-y-3">
        <Search />
      </div>
      <Stats variant={variant} />
    </LiveDemo>
  );
}
