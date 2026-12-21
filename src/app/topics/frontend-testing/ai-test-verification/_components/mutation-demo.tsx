"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { StatusPill, ToneResult, type Outcome } from "../../_components/demo-ui";
import { BRANCHES, MUTANTS, SOURCE, SUITES, branchCoverage, passes, type Mutant } from "./mutation";

// 커버리지가 모두 100%인 세 테스트 묶음에 뮤턴트 여섯 개를 하나씩 넣어 돌린다.
// 묶음이 실패하면 뮤턴트를 "잡음", 그래도 통과하면 "생존"이다. 모든 테스트는 실제 함수로 실행한다.

interface Report {
  coverage: number[];
  /** [묶음][뮤턴트] 잡았으면 true */
  killed: boolean[][];
}

function runMutation(): Report {
  return {
    coverage: SUITES.map(branchCoverage),
    killed: SUITES.map((suite) => MUTANTS.map((mutant) => !passes(suite, mutant.fn))),
  };
}

export function MutationDemo() {
  const [report, setReport] = useState<Report | null>(null);
  const [focus, setFocus] = useState<Mutant>(MUTANTS[0]);

  const scores = report?.killed.map((row) => row.filter(Boolean).length);

  const outcome: Outcome = !report
    ? {
        tone: "neutral",
        label: "해 볼 일",
        text: "“뮤테이션 테스트 실행”을 누르세요. 세 묶음은 모두 원래 구현에서 통과하고, 분기 커버리지도 모두 100%입니다.",
      }
    : {
        tone: "bad",
        label: "결과",
        text: `커버리지는 셋 다 100%인데, 뮤턴트를 잡은 수는 ${SUITES.map((suite, index) => `${suite.name} ${scores![index]}개`).join(", ")}입니다. 뮤턴트 열을 눌러 어떤 버그가 살아남았는지 보세요.`,
      };

  return (
    <LiveDemo
      title="커버리지 100%인 테스트 세 묶음, 버그를 몇 개 잡나"
      task="뮤테이션 테스트를 실행하고, 뮤턴트 열을 눌러 각 테스트 묶음이 어떤 버그를 놓치는지 보세요."
      action={
        <DemoButton variant="primary" onClick={() => setReport(runMutation())} data-action="run-mutation">
          뮤테이션 테스트 실행
        </DemoButton>
      }
    >
      <div className="grid gap-3">
        <div className="min-w-0">
          <p className="mb-1 font-mono text-[11px] text-neutral-500">src/shipping.ts · {focus.id} 적용</p>
          <pre className="overflow-x-auto rounded-md bg-[#24292e] px-4 py-3 font-mono text-xs leading-5 text-neutral-200">
            {SOURCE.map((line, index) =>
              index === focus.line ? (
                <div key={index}>
                  <div className="bg-rose-500/20 text-rose-300">- {line}</div>
                  <div className="bg-emerald-500/20 text-emerald-300">+ {focus.after}</div>
                </div>
              ) : (
                <div key={index}>{"  " + line}</div>
              ),
            )}
          </pre>
        </div>
        <div className="rounded-md border border-neutral-200 p-3 text-xs dark:border-neutral-800">
          <p className="font-semibold">
            {focus.id} · <span className="font-mono font-normal">{focus.operator}</span>
          </p>
          <p className="mt-1 text-neutral-600 dark:text-neutral-400">살아남으면 놓치는 버그: {focus.meaning}</p>
          <p className="mt-2 min-h-8 text-neutral-600 dark:text-neutral-400">
            {report
              ? (() => {
                  const column = MUTANTS.indexOf(focus);
                  const survivors = SUITES.filter((_, row) => !report.killed[row][column]).map((suite) => suite.name);
                  return survivors.length ? `살아남은 묶음: ${survivors.join(", ")}` : "세 묶음 모두 잡았다";
                })()
              : "실행하면 이 뮤턴트를 어느 묶음이 잡는지 나온다"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
            <tr>
              <th className="py-2 pr-3 font-medium">AI가 짠 테스트</th>
              <th className="py-2 pr-3 font-medium">분기 커버리지</th>
              {MUTANTS.map((mutant) => (
                <th key={mutant.id} className="py-1 pr-1 font-medium">
                  <button
                    type="button"
                    onClick={() => setFocus(mutant)}
                    aria-pressed={focus.id === mutant.id}
                    data-action={`mutant-${mutant.id}`}
                    className={`rounded px-1.5 py-0.5 font-mono ${focus.id === mutant.id ? "bg-foreground text-background" : "hover:bg-neutral-100 dark:hover:bg-neutral-800"}`}
                  >
                    {mutant.id}
                  </button>
                </th>
              ))}
              <th className="py-2 font-medium">뮤테이션 점수</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {SUITES.map((suite, row) => (
              <tr key={suite.id}>
                <td className="py-2 pr-3 align-top">
                  <span className="font-medium">{suite.name}</span>
                  <span className="block max-w-56 text-[11px] leading-4 text-neutral-500">{suite.origin}</span>
                </td>
                <td className="py-2 pr-3 align-top font-mono text-xs tabular-nums">
                  {report ? `${report.coverage[row]}/${BRANCHES.length} (${Math.round((report.coverage[row] / BRANCHES.length) * 100)}%)` : "-"}
                </td>
                {MUTANTS.map((mutant, column) => (
                  <td key={mutant.id} className={`py-2 pr-1 align-top ${focus.id === mutant.id ? "bg-neutral-50 dark:bg-neutral-900" : ""}`}>
                    {report ? (
                      <StatusPill status={report.killed[row][column] ? "pass" : "fail"}>
                        {report.killed[row][column] ? "잡음" : "생존"}
                      </StatusPill>
                    ) : (
                      <StatusPill status="idle">대기</StatusPill>
                    )}
                  </td>
                ))}
                <td className="py-2 align-top font-mono text-xs font-semibold tabular-nums" data-stat={`score-${suite.id}`}>
                  {scores ? `${scores[row]}/${MUTANTS.length} (${Math.round((scores[row] / MUTANTS.length) * 100)}%)` : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
