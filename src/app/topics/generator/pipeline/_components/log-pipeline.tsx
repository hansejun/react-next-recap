"use client";

import { useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { firstErrorsArray, firstErrorsPipeline, LOGS, type Counter } from "./logs";

export type PipelineVariant = "array" | "generator";

const RUNS = 20;

const VARIANT_LABEL: Record<PipelineVariant, string> = {
  array: "logs.map(parse).filter(isError).map(normalize).slice(0, 10)",
  generator: "pipe(logs, map(parse), filter(isError), map(normalize), take(10))",
};

interface Result {
  messages: string[];
  counter: Counter;
  medianMs: number;
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

export function LogPipeline({ variant }: { variant: PipelineVariant }) {
  const [result, setResult] = useState<Result | null>(null);

  const run = () => {
    const fn = variant === "array" ? firstErrorsArray : firstErrorsPipeline;
    // 호출 횟수는 한 번 실행한 값, 시간은 20번 실행한 중앙값
    const counter: Counter = { parse: 0, normalize: 0, arrays: 0, arrayItems: 0 };
    const messages = fn(LOGS, counter);
    const times: number[] = [];
    for (let i = 0; i < RUNS; i++) {
      const start = performance.now();
      fn(LOGS, { parse: 0, normalize: 0, arrays: 0, arrayItems: 0 });
      times.push(performance.now() - start);
    }
    setResult({ messages, counter, medianMs: median(times) });
  };

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <button type="button" data-action={`run-${variant}`} onClick={run} className={buttonClass}>
        첫 에러 10개 찾기
      </button>
      <ol className="min-h-10 font-mono text-[11px] leading-5 text-neutral-500">
        {result ? (
          result.messages.slice(0, 2).map((message) => <li key={message}>{message}</li>)
        ) : (
          <li>로그 {fmt(LOGS.length)}줄 중 ERROR 로그 10개의 메시지를 정리한다.</li>
        )}
        {result && <li>… 외 {result.messages.length - 2}개</li>}
      </ol>
      <StatGrid
        stats={[
          { metric: "parseCalls", id: `parse-${variant}`, value: result ? `${fmt(result.counter.parse)}회` : null },
          {
            metric: "normalizeCalls",
            id: `normalize-${variant}`,
            value: result ? `${fmt(result.counter.normalize)}회` : null,
          },
          {
            metric: "intermediateArrays",
            id: `arrays-${variant}`,
            value: result ? `${result.counter.arrays}개 (${fmt(result.counter.arrayItems)}항목)` : null,
          },
          { metric: "pipelineTime", id: `time-${variant}`, value: result ? `${result.medianMs.toFixed(2)}ms` : null },
        ]}
      />
    </DemoCard>
  );
}
