"use client";

import { useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { nextClassesArray, nextClassesStream, toKey, type Counter } from "./schedule";

export type ScheduleVariant = "array" | "stream";

export const COUNTS = [10, 60, 150] as const;

const VARIANT_LABEL: Record<ScheduleVariant, string> = {
  array: "1년치 배열 → filter → slice",
  stream: "days() → filter → take",
};

interface Result {
  requested: number;
  dates: Date[];
  created: number;
}

export function ClassSchedule({ variant }: { variant: ScheduleVariant }) {
  const [result, setResult] = useState<Result | null>(null);

  const run = (count: number) => {
    const counter: Counter = { created: 0 };
    const dates = variant === "array" ? nextClassesArray(count, counter) : nextClassesStream(count, counter);
    setResult({ requested: count, dates, created: counter.created });
  };

  const short = result !== null && result.dates.length < result.requested;

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-neutral-500">다음 수업</span>
        {COUNTS.map((count) => (
          <button
            key={count}
            type="button"
            data-action={`${variant}-${count}`}
            onClick={() => run(count)}
            className={buttonClass}
          >
            {count}회
          </button>
        ))}
      </div>
      <p className="min-h-10 font-mono text-[11px] leading-5 text-neutral-500">
        {result
          ? `${result.dates.slice(0, 4).map(toKey).join(", ")} … 마지막 ${
              result.dates.length > 0 ? toKey(result.dates[result.dates.length - 1]) : "-"
            }`
          : "버튼을 누르면 2026-12-16부터 화·목 수업 날짜를 찾는다."}
      </p>
      <StatGrid
        stats={[
          {
            metric: "resultCount",
            id: `found-${variant}`,
            value: result ? `${result.dates.length} / ${result.requested}회` : null,
            warn: short,
          },
          { metric: "datesCreated", id: `created-${variant}`, value: result ? `${fmt(result.created)}개` : null },
        ]}
      />
    </DemoCard>
  );
}
