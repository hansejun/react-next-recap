"use client";

import { useRef, useState, type CSSProperties } from "react";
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
      <span className="w-14 font-mono text-neutral-400">#{index + 1}</span>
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
      className="overflow-y-auto rounded border border-neutral-200 dark:border-neutral-800"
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
        className="min-w-0 flex-1 overflow-y-auto rounded border border-neutral-200 dark:border-neutral-800"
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
          <dt className="text-sky-600 dark:text-sky-400">보이는 행</dt>
          <dd data-stat="range-visible">
            #{first + 1}–#{last}
          </dd>
        </div>
        <div>
          <dt className="text-emerald-600 dark:text-emerald-400">DOM에 있는 행</dt>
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
      <dt className="text-xs text-neutral-500">
        <Term description={metric.description} align={align}>
          {metric.name}
        </Term>
      </dt>
      <dd data-stat={`${id}-${mode}`} className="font-mono tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function MetricsPanel({ mode, values }: { mode: Mode; values: ListValues }) {
  return (
    <dl className="grid grid-cols-2 gap-3 border-t border-neutral-200 pt-3 sm:grid-cols-5 dark:border-neutral-800">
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

/** 행 수를 바꿔 가며 전부 렌더(all)와 가상화(virtual)의 비용을 비교하는 데모 */
export function ListDemo({ mode }: { mode: Mode }) {
  const [count, setCount] = useState(COUNTS[0]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { values, begin, reset } = useListMetrics(scrollRef, count);

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label className="flex items-center gap-2 text-neutral-500">
          행 수
          <select
            data-action={`count-${mode}`}
            value={count}
            onChange={(e) => {
              // 행 수를 바꾼 이벤트 시각부터 마운트까지를 잰다
              begin(e.timeStamp);
              if (scrollRef.current) scrollRef.current.scrollTop = 0;
              setCount(Number(e.target.value));
            }}
            className="rounded border border-neutral-300 bg-transparent px-2 py-1 text-foreground dark:border-neutral-700"
          >
            {COUNTS.map((n) => (
              <option key={n} value={n}>
                {n.toLocaleString()}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          data-action={`reset-${mode}`}
          onClick={reset}
          className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          Long Task 초기화
        </button>
        <span className="text-neutral-500">
          {mode === "all" ? "모든 행을 DOM에 렌더" : "보이는 행 + overscan만 렌더"}
        </span>
      </div>
      {mode === "all" ? (
        <AllRows count={count} scrollRef={scrollRef} />
      ) : (
        <VirtualRows count={count} scrollRef={scrollRef} />
      )}
      <MetricsPanel mode={mode} values={values} />
    </div>
  );
}
