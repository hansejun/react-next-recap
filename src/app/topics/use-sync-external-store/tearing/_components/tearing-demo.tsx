"use client";

import {
  startTransition,
  useCallback,
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { counterStore, slowDown } from "./store";
import { median, resultsStores, type Variant } from "./results";

const CELL_COUNT = 40;
const CELL_COST_MS = 4;
const TRIAL_COUNT = 20;

function cellStyle(value: number) {
  return { backgroundColor: `hsl(${(value * 47) % 360} 70% 80%)`, color: "#1f2937" };
}

// 문제: 렌더 중에 외부 스토어의 가변 값을 직접 읽는다.
function BadCell() {
  slowDown(CELL_COST_MS);
  const value = counterStore.value;
  return (
    <div data-v={value} style={cellStyle(value)} className="rounded px-1 py-1 text-center text-xs tabular-nums">
      {value}
    </div>
  );
}

// 해결: 같은 값을 useSyncExternalStore로 읽는다.
function GoodCell() {
  slowDown(CELL_COST_MS);
  const value = useSyncExternalStore(counterStore.subscribe, counterStore.getSnapshot);
  return (
    <div data-v={value} style={cellStyle(value)} className="rounded px-1 py-1 text-center text-xs tabular-nums">
      {value}
    </div>
  );
}

// memo: 커밋 후 부모의 state 변경으로 칸들이 다시 렌더되어 찢어진 화면이 "치유"되는 일을 막는다
const Grid = memo(function Grid({ variant, onCommit }: { variant: Variant; onCommit: (root: HTMLElement) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const Cell = variant === "bad" ? BadCell : GoodCell;

  // 커밋 직후, DOM에 실제로 그려진 값들을 모두 모아 본다
  useLayoutEffect(() => {
    if (rootRef.current) onCommit(rootRef.current);
  }, [onCommit]);

  return (
    <div ref={rootRef} className="grid grid-cols-8 gap-1">
      {Array.from({ length: CELL_COUNT }, (_, i) => (
        <Cell key={i} />
      ))}
    </div>
  );
});

// 폴링 없이 결과 스토어만 구독하는 지표 패널. 데모 본체와 형제라 서로의 렌더에 영향이 없다.
function Stats({ variant }: { variant: Variant }) {
  const store = resultsStores[variant];
  const r = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const rows: [string, string, string][] = [
    ["trials", "시도", `${r.trials}회`],
    ["torn", "찢어진 커밋", `${r.torn}회`],
    ["maxDistinct", "한 커밋 안 서로 다른 값 (최대)", `${r.maxDistinct}개`],
    ["commitTime", "커밋까지 시간 (중앙값)", r.trials ? `${median(r.commitTimes).toFixed(0)}ms` : "-"],
    ["longTask", "최장 Long Task (중앙값)", r.trials ? `${median(r.longTasks).toFixed(0)}ms` : "-"],
  ];
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
      {rows.map(([id, label, text]) => (
        <div key={id} className="contents">
          <dt className="text-neutral-600 dark:text-neutral-400">{label}</dt>
          <dd data-stat={`${id}-${variant}`} className="text-right font-mono font-semibold tabular-nums">
            {text}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function Demo({ variant }: { variant: Variant }) {
  const [show, setShow] = useState(false);
  const [running, setRunning] = useState(false);
  const [lastDistinct, setLastDistinct] = useState<number | null>(null);
  const pending = useRef<{ start: number; resolve: (r: { distinct: number; commitTime: number }) => void } | null>(null);
  const longTasks = useRef<{ start: number; duration: number }[]>([]);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);

  // Long Task 관찰. 기록만 쌓고 화면은 건드리지 않는다.
  useEffect(() => {
    if (typeof PerformanceObserver === "undefined") return;
    const observer = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) longTasks.current.push({ start: e.startTime, duration: e.duration });
    });
    try {
      observer.observe({ type: "longtask", buffered: false });
    } catch {
      return;
    }
    return () => observer.disconnect();
  }, []);

  const handleCommit = useCallback((root: HTMLElement) => {
    const current = pending.current;
    if (!current) return;
    // 렌더 도중 스토어를 바꾸던 타이머는 커밋과 함께 멈춘다
    if (ticker.current) clearInterval(ticker.current);
    const values = new Set(Array.from(root.querySelectorAll("[data-v]"), (el) => el.getAttribute("data-v")));
    pending.current = null;
    current.resolve({ distinct: values.size, commitTime: performance.now() - current.start });
  }, []);

  async function runTrial() {
    // 이전 화면을 비워 두어, 트랜지션 렌더 중에는 구독 중인 컴포넌트가 없게 한다
    setShow(false);
    await sleep(60);
    const start = performance.now();
    const done = new Promise<{ distinct: number; commitTime: number }>((resolve) => {
      pending.current = { start, resolve };
    });
    // 렌더가 양보하는 사이에 스토어가 바뀐다
    ticker.current = setInterval(() => counterStore.increment(), 10);
    startTransition(() => setShow(true));
    const { distinct, commitTime } = await done;
    setLastDistinct(distinct);
    await sleep(120); // longtask 항목이 도착할 때까지 기다린다
    const longTask = Math.max(
      0,
      ...longTasks.current.filter((t) => t.start >= start).map((t) => t.duration),
    );
    longTasks.current = [];
    resultsStores[variant].record({ distinct, commitTime, longTask });
  }

  async function run(times: number) {
    setRunning(true);
    for (let i = 0; i < times; i++) await runTrial();
    setRunning(false);
  }

  const task =
    variant === "bad"
      ? "'1회 시도'를 눌러 보세요. 같은 화면의 칸 40개가 모두 같은 값을 보여야 하는데 그렇지 않습니다."
      : "같은 '1회 시도'를 눌러 비교해 보세요. 이번에는 칸 40개가 모두 같은 값이어야 합니다.";

  return (
    <LiveDemo
      title={variant === "bad" ? "렌더 중 직접 읽기" : "useSyncExternalStore로 읽기"}
      task={task}
      action={
        <DemoButton variant="quiet" data-action={`reset-${variant}`} disabled={running} onClick={() => resultsStores[variant].reset()}>
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" data-action={`run-one-${variant}`} disabled={running} onClick={() => run(1)}>
          1회 시도
        </DemoButton>
        <DemoButton data-action={`run-many-${variant}`} disabled={running} onClick={() => run(TRIAL_COUNT)}>
          {TRIAL_COUNT}회 시도
        </DemoButton>
      </div>
      <div className="min-h-[9rem]">
        {show ? (
          <Grid variant={variant} onCommit={handleCommit} />
        ) : (
          <p className="py-14 text-center text-sm text-neutral-600 dark:text-neutral-400">
            {running ? "렌더 중..." : "시도를 누르면 칸 40개를 트랜지션으로 렌더합니다"}
          </p>
        )}
      </div>
      <TrialResult variant={variant} lastDistinct={lastDistinct} />
      <Stats variant={variant} />
    </LiveDemo>
  );
}

/** 방금 시도의 결과 한 줄. 칸 색이 섞였는지를 글로 알려 준다. */
function TrialResult({ variant, lastDistinct }: { variant: Variant; lastDistinct: number | null }) {
  const store = resultsStores[variant];
  const r = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const num = "mx-0.5 font-mono text-xl font-semibold tabular-nums";
  const bad = "text-rose-700 dark:text-rose-300";
  const good = "text-emerald-700 dark:text-emerald-300";
  return (
    <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
      <span data-stat={`lastDistinct-${variant}`}>
        {lastDistinct === null ? (
          <span className="text-neutral-600 dark:text-neutral-400">시도하면 방금 커밋된 칸들이 같은 값이었는지 여기에 나옵니다.</span>
        ) : lastDistinct > 1 ? (
          <>
            <span className="font-semibold">찢어졌습니다.</span> 같은 화면에 서로 다른 값이
            <span className={`${num} ${bad}`}>{lastDistinct}</span>개 찍혔습니다.
          </>
        ) : (
          <>
            <span className="font-semibold">찢어지지 않았습니다.</span> 40칸이 모두 같은 값입니다.
          </>
        )}
      </span>
      {r.trials > 1 && (
        <>
          {" "}
          <span className="whitespace-nowrap">
            {r.trials}회 중 찢어진 커밋
            <span className={`${num} ${r.torn > 0 ? bad : good}`}>{r.torn}</span>회
          </span>
        </>
      )}
    </DemoResult>
  );
}

export function TearingDemo({ variants }: { variants: Variant[] }) {
  return (
    <div className={`grid gap-4 ${variants.length > 1 ? "md:grid-cols-2" : ""}`}>
      {variants.map((v) => (
        <Demo key={v} variant={v} />
      ))}
    </div>
  );
}
