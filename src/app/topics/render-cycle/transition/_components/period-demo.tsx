"use client";

import { memo, useLayoutEffect, useRef, useState, useTransition } from "react";
import { DemoButton } from "@/components/live-demo";
import { DemoCard, Emph, ResultLine, StatGrid, TraceTimeline } from "../../_components/demo-ui";
import type { TraceEntry } from "../../_components/flow-types";
import { afterPaint, createRecorder } from "../../_components/recorder";

export type PeriodVariant = "sync" | "transition";

const LABEL: Record<PeriodVariant, string> = {
  sync: "setTablePeriod(next)",
  transition: "startTransition(() => setTablePeriod(next))",
};

const PERIODS = [7, 30, 90];
const ROWS = Array.from({ length: 150 }, (_, index) => index);
const ROW_COST_MS = 1.5;
const recorders = { sync: createRecorder(), transition: createRecorder() };

/** 그리는 데 1.5ms 걸리는 무거운 행 */
function Row({ index, period, variant }: { index: number; period: number; variant: PeriodVariant }) {
  recorders[variant].renderFor("표 렌더", ROW_COST_MS);
  return (
    <li className="flex justify-between px-2 py-1">
      <span>상품 {index + 1}</span>
      <span className="font-mono tabular-nums">{((index + 3) * period * 37) % 1000}건</span>
    </li>
  );
}

const SalesTable = memo(function SalesTable({ period, variant }: { period: number; variant: PeriodVariant }) {
  return (
    <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
      {ROWS.map((index) => (
        <Row key={index} index={index} period={period} variant={variant} />
      ))}
    </ul>
  );
});

interface Result {
  nextPaint: number;
  shown: number;
  longest: number;
  trace: TraceEntry[];
}

export function PeriodDemo({ variant }: { variant: PeriodVariant }) {
  const recorder = recorders[variant];
  const [selected, setSelected] = useState(PERIODS[0]); // 버튼 강조 (급함)
  const [tablePeriod, setTablePeriod] = useState(PERIODS[0]); // 무거운 표
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<Result | null>(null);
  const run = useRef<{ clickedAt: number; nextPaint: number; longest: number; observer: PerformanceObserver } | null>(null);

  const handleSelect = (next: number, clickedAt: number) => {
    if (next === selected) return;
    startMeasure(clickedAt);
    recorder.mark("loop", "click 핸들러");
    setSelected(next);
    if (variant === "transition") startTransition(() => setTablePeriod(next));
    else setTablePeriod(next);
  };

  const startMeasure = (clickedAt: number) => {
    run.current?.observer.disconnect();
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) current.longest = Math.max(current.longest, entry.duration);
    });
    const current = { clickedAt, nextPaint: 0, longest: 0, observer };
    run.current = current;
    recorder.start(clickedAt);
    recorder.trackFrames();
    observer.observe({ type: "longtask" });
    afterPaint((paintedAt) => {
      current.nextPaint = paintedAt - clickedAt;
    });
  };

  useLayoutEffect(() => {
    recorder.mark("react", "커밋: 버튼 강조");
  }, [selected, recorder]);

  useLayoutEffect(() => {
    const current = run.current;
    if (!current) return;
    recorder.mark("react", "커밋: 새 표");
    afterPaint((paintedAt) => {
      const trace = recorder.stop();
      // Long Task는 작업이 끝난 뒤에 보고되므로 조금 기다렸다가 확정한다
      setTimeout(() => {
        if (run.current !== current) return;
        current.observer.disconnect();
        setResult({ nextPaint: current.nextPaint, shown: paintedAt - current.clickedAt, longest: current.longest, trace });
      }, 100);
    });
  }, [tablePeriod, recorder]);

  return (
    <DemoCard
      label={LABEL[variant]}
      task="30일 버튼을 눌러 보세요. 표가 다시 그려지는 동안 버튼이 곧바로 바뀌는지 보세요."
    >
      <div className="flex min-h-9 items-center gap-2">
        {PERIODS.map((period) => (
          <DemoButton
            key={period}
            variant={!result && period === 30 ? "primary" : "outline"}
            data-run={`${variant}-${period}`}
            aria-pressed={period === selected}
            onClick={(event) => handleSelect(period, event.timeStamp)}
            className="aria-pressed:border-foreground aria-pressed:bg-neutral-200 dark:aria-pressed:bg-neutral-700"
          >
            {period}일
          </DemoButton>
        ))}
        <span className="text-sm text-neutral-600 dark:text-neutral-400">{isPending ? "표 갱신 중..." : ""}</span>
      </div>
      <div className={`h-28 overflow-y-auto overscroll-contain text-xs ${isPending ? "opacity-50" : ""}`}>
        <SalesTable period={tablePeriod} variant={variant} />
      </div>
      <ResultLine>
        {!result ? (
          <span className="text-neutral-600 dark:text-neutral-400">
            기간 버튼을 누르면 클릭부터 화면이 바뀔 때까지 걸린 시간이 여기에 나옵니다.
          </span>
        ) : result.nextPaint > 200 ? (
          <>
            {selected}일을 눌렀더니 <Emph tone="bad">{Math.round(result.nextPaint)}ms 동안 화면이 멈췄고</Emph> 그 뒤에야 버튼과
            표가 함께 바뀌었습니다.
          </>
        ) : (
          <>
            {selected}일을 누르자 <Emph tone="good">{Math.round(result.nextPaint)}ms 만에 버튼이 먼저 바뀌었고</Emph> 표는{" "}
            {Math.round(result.shown)}ms 뒤에 완성됐습니다.
          </>
        )}
      </ResultLine>
      <StatGrid
        stats={[
          {
            metric: "nextPaint",
            id: `paint-${variant}`,
            value: result && `${Math.round(result.nextPaint)}ms`,
            warn: (result?.nextPaint ?? 0) > 200,
          },
          {
            metric: "longestTask",
            id: `longest-${variant}`,
            value: result && (result.longest ? `${Math.round(result.longest)}ms` : "50ms 미만"),
            warn: (result?.longest ?? 0) > 50,
          },
          { metric: "resultShown", id: `shown-${variant}`, value: result && `${Math.round(result.shown)}ms` },
        ]}
      />
      <TraceTimeline entries={result?.trace ?? null} id={variant} rows={5} />
    </DemoCard>
  );
}
