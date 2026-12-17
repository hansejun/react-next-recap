"use client";

import { useRef, useState, type CSSProperties } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC, type Mode } from "./metrics";
import { useListMetrics, type ListValues } from "./use-list-metrics";
import { useVirtualList } from "./use-virtual-list";

const COUNTS = [1000, 10000];
const ROW_HEIGHT = 32;
const VIEWPORT_HEIGHT = 320;
const OVERSCAN = 3;

const LEVELS = ["INFO", "DEBUG", "WARN", "INFO", "ERROR"];

/** 로그 한 줄. 행 하나에 요소가 몇 개 들어 있다. */
function LogRow({ index, style }: { index: number; style?: CSSProperties }) {
  const level = LEVELS[index % LEVELS.length];
  return (
    <div
      data-row
      style={style}
      className="flex h-8 items-center gap-3 border-b border-neutral-100 px-3 text-xs dark:border-neutral-900"
    >
      <span className="w-14 font-mono text-neutral-500">#{index + 1}</span>
      <span className="flex-1 truncate">request handled in {(index % 97) + 3}ms</span>
      <span
        className={`rounded px-1.5 font-mono text-[10px] ${
          level === "ERROR"
            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
            : "bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400"
        }`}
      >
        {level}
      </span>
    </div>
  );
}

/** 전부 렌더: 행 수만큼 DOM을 만든다 */
function AllRows({ count, scrollRef }: { count: number; scrollRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={scrollRef}
      data-scroll="all"
      style={{ height: VIEWPORT_HEIGHT }}
      className="overflow-y-auto rounded border border-neutral-300 dark:border-neutral-700"
    >
      {Array.from({ length: count }, (_, i) => (
        <LogRow key={i} index={i} />
      ))}
    </div>
  );
}

/** 가상화: 보이는 범위 + overscan만 DOM에 둔다 */
function VirtualRows({ count, scrollRef }: { count: number; scrollRef: React.RefObject<HTMLDivElement | null> }) {
  const { start, end, first, last, totalHeight } = useVirtualList({
    count,
    rowHeight: ROW_HEIGHT,
    overscan: OVERSCAN,
    scrollRef,
  });

  return (
    <div className="flex gap-4">
      <div
        ref={scrollRef}
        data-scroll="virtual"
        style={{ height: VIEWPORT_HEIGHT }}
        className="min-w-0 flex-1 overflow-y-auto rounded border border-neutral-300 dark:border-neutral-700"
      >
        {/* 전체 높이를 가진 빈 공간. 스크롤바 길이를 만든다 */}
        <div style={{ height: totalHeight, position: "relative" }}>
          {Array.from({ length: end - start }, (_, k) => {
            const index = start + k;
            return (
              <LogRow
                key={index}
                index={index}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  transform: `translateY(${index * ROW_HEIGHT}px)`,
                }}
              />
            );
          })}
        </div>
      </div>
      <Minimap count={count} start={start} end={end} first={first} last={last} />
    </div>
  );
}

/** 전체 목록을 세로로 줄여 그린 미니맵. 보이는 창(sky)과 실제로 DOM에 있는 범위(emerald)를 보여 준다. */
function Minimap({
  count,
  start,
  end,
  first,
  last,
}: {
  count: number;
  start: number;
  end: number;
  first: number;
  last: number;
}) {
  const toPx = (rows: number) => (rows / count) * VIEWPORT_HEIGHT;
  return (
    <div className="w-44 shrink-0 space-y-2 text-xs">
      <div
        data-minimap
        style={{ height: VIEWPORT_HEIGHT }}
        className="relative w-8 rounded border border-dashed border-neutral-300 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900"
      >
        <div
          className="absolute inset-x-0 min-h-[3px] bg-emerald-400/70"
          style={{ top: toPx(start), height: toPx(end - start) }}
        />
        <div
          className="absolute -inset-x-1 min-h-[3px] border border-sky-500"
          style={{ top: toPx(first), height: toPx(last - first) }}
        />
      </div>
      <dl className="space-y-1 font-mono text-[11px] leading-4">
        <div>
          <dt className="text-sky-700 dark:text-sky-400">보이는 행</dt>
          <dd data-stat="range-visible">
            #{first + 1}–#{last}
          </dd>
        </div>
        <div>
          <dt className="text-emerald-700 dark:text-emerald-400">DOM에 있는 행</dt>
          <dd data-stat="range-rendered">
            #{start + 1}–#{end} ({end - start}개)
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Stat({
  mode,
  id,
  metric,
  value,
  align,
}: {
  mode: Mode;
  id: string;
  metric: { name: string; description: string };
  value: string;
  /** 줄 오른쪽 끝의 지표는 툴팁을 오른쪽에 맞춘다 */
  align?: "start" | "end";
}) {
  return (
    <div>
      <dt className="text-xs text-neutral-600 dark:text-neutral-400">
        <Term description={metric.description} align={align}>
          {metric.name}
        </Term>
      </dt>
      <dd data-stat={`${id}-${mode}`} className="font-mono text-base font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function MetricsPanel({ mode, values }: { mode: Mode; values: ListValues }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      <Stat mode={mode} id="domRows" metric={METRIC.domRows} value={String(values.rows)} />
      <Stat mode={mode} id="domNodes" metric={METRIC.domNodes} value={String(values.nodes)} />
      <Stat
        mode={mode}
        id="initialRender"
        metric={METRIC.initialRender}
        value={values.renderMs === null ? "-" : `${values.renderMs.toFixed(0)}ms`}
      />
      <Stat mode={mode} id="longTaskMax" metric={METRIC.longTaskMax} value={`${values.longTaskMax.toFixed(0)}ms`} />
      <Stat
        mode={mode}
        id="longTaskSum"
        metric={METRIC.longTaskSum}
        value={`${values.longTaskSum.toFixed(0)}ms`}
        align="end"
      />
    </dl>
  );
}

function ListResult({ mode, count, touched, values }: { mode: Mode; count: number; touched: boolean; values: ListValues }) {
  const big = count >= 10000;
  return (
    <DemoResult className="min-h-[6rem]">
      {!touched ? (
        <p>
          지금은 {count.toLocaleString()}행입니다. 행 수를 <strong>10,000</strong>으로 바꾸면 DOM과 렌더 시간이 어떻게 달라지는지 여기에
          알려 줍니다.
        </p>
      ) : (
        <p>
          <span
            className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${
              mode === "all" ? (big ? DEMO_TONE.bad.pill : DEMO_TONE.neutral.pill) : DEMO_TONE.good.pill
            }`}
          >
            {mode === "all" ? "행 수에 비례" : "행 수와 무관"}
          </span>
          {count.toLocaleString()}행 중 DOM에 만든 행은 {values.rows.toLocaleString()}개, DOM 노드는 {values.nodes.toLocaleString()}개입니다.
          {" "}행 수를 바꾼 순간 가장 길게 메인 스레드를 막은 시간은 {values.longTaskMax.toFixed(0)}ms입니다.
        </p>
      )}
    </DemoResult>
  );
}

/** 행 수를 바꿔 가며 전부 렌더(all)와 가상화(virtual)의 비용을 비교하는 데모 */
export function ListDemo({ mode }: { mode: Mode }) {
  const [count, setCount] = useState(COUNTS[0]);
  const [touched, setTouched] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { values, begin, reset } = useListMetrics(scrollRef, count);

  return (
    <LiveDemo
      title={mode === "all" ? "모든 행을 DOM에 렌더" : "보이는 행 + overscan만 렌더"}
      task={
        <>
          <strong>행 수</strong>를 10,000으로 바꾸고 목록을 스크롤해 보세요.{" "}
          {mode === "all"
            ? "바꾸는 순간 DOM이 얼마나 늘고 메인 스레드가 얼마나 막히는지 결과 칸에서 확인합니다."
            : "DOM의 행이 몇 개인지 미니맵과 결과 칸에서 확인합니다."}
        </>
      }
      action={
        <DemoButton variant="quiet" data-action={`reset-${mode}`} onClick={reset}>
          Long Task 초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm font-medium">
          행 수
          <select
            data-action={`count-${mode}`}
            value={count}
            onChange={(e) => {
              // 행 수를 바꾼 이벤트 시각부터 마운트까지를 잰다
              begin(e.timeStamp);
              if (scrollRef.current) scrollRef.current.scrollTop = 0;
              setCount(Number(e.target.value));
              setTouched(true);
            }}
            className="h-9 rounded-md border-2 border-foreground bg-background px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {COUNTS.map((n) => (
              <option key={n} value={n}>
                {n.toLocaleString()}
              </option>
            ))}
          </select>
        </label>
      </div>
      {mode === "all" ? (
        <AllRows count={count} scrollRef={scrollRef} />
      ) : (
        <VirtualRows count={count} scrollRef={scrollRef} />
      )}
      <ListResult mode={mode} count={count} touched={touched} values={values} />
      <MetricsPanel mode={mode} values={values} />
    </LiveDemo>
  );
}
