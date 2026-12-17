"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, Meter, Sample, StatGrid, Verdict } from "../../_components/demo-ui";
import { firstErrorsArray, firstErrorsPipeline, LOGS, type Counter } from "./logs";

export type PipelineVariant = "array" | "generator";

const RUNS = 20;

const VARIANT_TITLE: Record<PipelineVariant, string> = {
  array: "배열 체이닝: logs.map(parse).filter(isError)...slice(0, 10)",
  generator: "제너레이터 파이프라인: pipe(logs, map(parse), filter(isError)..., take(10))",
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

  // parse가 로그 전체의 절반 넘게 실행됐으면 "필요한 것보다 많이 읽었다"고 본다
  const share = result ? result.counter.parse / LOGS.length : 0;
  const wasteful = share > 0.5;
  const tone = result ? (wasteful ? "bad" : "good") : "neutral";

  return (
    <LiveDemo
      title={VARIANT_TITLE[variant]}
      task={`'첫 에러 10개 찾기'를 눌러, 에러 10개를 얻으려고 로그를 몇 줄이나 읽는지 보세요.`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton variant="primary" data-action={`run-${variant}`} onClick={run}>
          첫 에러 10개 찾기
        </DemoButton>
        <span className="text-sm text-neutral-600 dark:text-neutral-400">로그 {fmt(LOGS.length)}줄 중에서 찾습니다</span>
      </div>
      <Meter
        label="parse가 읽은 로그 줄"
        valueText={result ? `${fmt(result.counter.parse)} / ${fmt(LOGS.length)}줄` : `- / ${fmt(LOGS.length)}줄`}
        ratio={share}
        tone={tone}
      />
      <StatGrid
        stats={[
          { metric: "parseCalls", id: `parse-${variant}`, value: result ? `${fmt(result.counter.parse)}회` : null, tone },
          {
            metric: "normalizeCalls",
            id: `normalize-${variant}`,
            value: result ? `${fmt(result.counter.normalize)}회` : null,
            tone,
          },
          {
            metric: "intermediateArrays",
            id: `arrays-${variant}`,
            value: result ? `${result.counter.arrays}개 (${fmt(result.counter.arrayItems)}항목)` : null,
            tone,
            lines: 2,
          },
          { metric: "pipelineTime", id: `time-${variant}`, value: result ? `${result.medianMs.toFixed(2)}ms` : null },
        ]}
      />
      <Sample label="찾은 에러 로그 (앞 2개만 표시)">
        {result ? (
          <ol>
            {result.messages.slice(0, 2).map((message) => (
              <li key={message}>{message}</li>
            ))}
            <li>… 외 {result.messages.length - 2}개</li>
          </ol>
        ) : (
          "아직 실행 전입니다."
        )}
      </Sample>
      <Verdict tone={tone}>
        {!result
          ? "버튼을 누르면 결과가 여기에 나옵니다. 10개만 필요하므로 읽은 줄이 적을수록 좋습니다."
          : wasteful
            ? `에러 10개를 얻으려고 ${fmt(result.counter.parse)}줄을 모두 parse했습니다. 필요한 것은 앞쪽 몇백 줄이었는데 뒤쪽 줄까지 전부 처리했고, 그 사이에 중간 배열 ${result.counter.arrays}개를 만들어 버렸습니다.`
            : `에러 10개를 찾는 데 ${fmt(result.counter.parse)}줄만 parse했습니다(전체의 ${((share) * 100).toFixed(1)}%). 10개가 모이자 앞 단계도 거기서 멈췄고, 중간 배열은 만들지 않았습니다.`}
      </Verdict>
    </LiveDemo>
  );
}
