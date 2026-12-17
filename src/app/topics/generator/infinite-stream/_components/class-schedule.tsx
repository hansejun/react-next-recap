"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, Sample, StatGrid, Verdict } from "../../_components/demo-ui";
import { nextClassesArray, nextClassesStream, toKey, type Counter } from "./schedule";

export type ScheduleVariant = "array" | "stream";

export const COUNTS = [10, 60, 150] as const;

const VARIANT_TITLE: Record<ScheduleVariant, string> = {
  array: "1년치 배열: 365일을 만들고 → filter → slice",
  stream: "무한 스트림: days() → filter → take",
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

  const found = result?.dates.length ?? 0;
  const short = result !== null && found < result.requested;
  // 수업 하나를 찾으려고 만든 날짜가 5개를 넘으면 필요 이상으로 만든 것으로 본다 (화·목 수업이라 이상적으로는 3~4개)
  const perClass = result && found > 0 ? result.created / found : 0;
  const wasteful = perClass > 5;
  const tone = result ? (short || wasteful ? "bad" : "good") : "neutral";

  return (
    <LiveDemo
      title={VARIANT_TITLE[variant]}
      task="다음 수업 10회, 60회, 150회를 차례로 눌러, 수업 날짜를 찾으려고 날짜를 몇 개 만드는지 보세요."
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-neutral-600 dark:text-neutral-400">다음 수업</span>
        {COUNTS.map((count) => (
          <DemoButton
            key={count}
            variant={count === COUNTS[0] ? "primary" : "outline"}
            aria-pressed={result?.requested === count}
            data-action={`${variant}-${count}`}
            onClick={() => run(count)}
            className={result?.requested === count ? "ring-2 ring-offset-2 ring-foreground" : ""}
          >
            {count}회 찾기
          </DemoButton>
        ))}
      </div>
      <StatGrid
        stats={[
          {
            metric: "resultCount",
            id: `found-${variant}`,
            value: result ? `${found} / ${result.requested}회` : null,
            tone: result ? (short ? "bad" : "good") : "neutral",
          },
          {
            metric: "datesCreated",
            id: `created-${variant}`,
            value: result ? `${fmt(result.created)}개` : null,
            tone: result ? (short || wasteful ? "bad" : "good") : "neutral",
          },
        ]}
      />
      <Sample label="찾은 수업 날짜 (앞 4개와 마지막)">
        {result
          ? `${result.dates.slice(0, 4).map(toKey).join(", ")} … 마지막 ${
              result.dates.length > 0 ? toKey(result.dates[result.dates.length - 1]) : "-"
            }`
          : "2026-12-16부터 화·목 수업 날짜를 찾습니다."}
      </Sample>
      <Verdict tone={tone}>
        {!result
          ? "버튼을 누르면 결과가 여기에 나옵니다. 요청한 만큼 찾고, 날짜는 적게 만들수록 좋습니다."
          : short
            ? `${result.requested}회를 요청했지만 ${found}회만 찾았습니다. 미리 만든 1년치(${fmt(result.created)}일)가 끝나서 더 찾을 수 없습니다. 결과가 조용히 잘렸습니다.`
            : wasteful
              ? `${result.requested}회를 찾으려고 날짜 ${fmt(result.created)}개를 만들었습니다(수업 1회당 ${perClass.toFixed(1)}개). 몇 회를 요청하든 1년치를 먼저 다 만들기 때문입니다.`
              : `${result.requested}회를 찾으려고 날짜 ${fmt(result.created)}개만 만들었습니다(수업 1회당 ${perClass.toFixed(1)}개). 필요한 만큼만 꺼냈으므로 요청이 많아도 끝까지 찾습니다.`}
      </Verdict>
    </LiveDemo>
  );
}
