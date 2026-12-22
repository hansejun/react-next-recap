"use client";

import { useState } from "react";
import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { SELECTED, ToneResult, type Outcome } from "../../_components/demo-ui";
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

// 표의 열: 묶음 이름, 분기 커버리지, 뮤턴트 여섯 칸, 뮤테이션 점수. 머리줄과 모든 행이 같은 열을 쓴다
// 좁은 화면에서는 이름과 점수를 윗줄에, 뮤턴트 여섯 칸을 아랫줄에 둔다
const ROW = "grid grid-cols-6 items-center gap-x-1.5 sm:grid-cols-[9rem_5rem_repeat(6,minmax(0,1fr))_4.5rem] sm:gap-x-2";

/** 뮤턴트 한 칸. 상자는 버그를 놓친(생존) 칸에만 둔다 */
function Cell({ killed, label }: { killed: boolean | null; label: string }) {
  const look =
    killed === null
      ? "border-transparent text-neutral-400 dark:text-neutral-500"
      : killed
        ? "border-transparent text-neutral-700 dark:text-neutral-300"
        : `font-semibold ${DEMO_TONE.bad.card}`;
  return (
    <div
      className={`flex h-12 flex-col items-center justify-center rounded-md border px-1 text-[13px] leading-4 whitespace-nowrap sm:h-9 sm:flex-row sm:gap-1 ${look}`}
    >
      {/* 좁은 화면에서는 위의 뮤턴트 이름 줄을 숨기므로 칸 안에 함께 적는다 */}
      <span className="mb-0.5 text-[10px] font-normal text-neutral-500 sm:hidden">{label}</span>
      <span className="inline-flex items-center gap-1">
        {killed === true && <CheckIcon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
        {killed === false && <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
        {killed === null ? "-" : killed ? "잡음" : "생존"}
      </span>
    </div>
  );
}

export function MutationDemo() {
  const [report, setReport] = useState<Report | null>(null);
  const [focus, setFocus] = useState<Mutant>(MUTANTS[0]);

  const scores = report?.killed.map((row) => row.filter(Boolean).length);
  const focusColumn = MUTANTS.indexOf(focus);
  const survivors = report ? SUITES.filter((_, row) => !report.killed[row][focusColumn]).map((suite) => suite.name) : [];

  const outcome: Outcome = !report
    ? {
        tone: "neutral",
        label: "해 볼 일",
        text: "“뮤테이션 테스트 실행”을 누르세요. 세 묶음은 모두 원래 구현에서 통과하고, 분기 커버리지도 모두 100%입니다.",
      }
    : {
        tone: "bad",
        label: "결과",
        text: `커버리지는 셋 다 100%인데, 뮤턴트를 잡은 수는 ${SUITES.map((suite, index) => `${suite.name} ${scores![index]}개`).join(", ")}입니다. 뮤턴트를 눌러 어떤 버그가 살아남았는지 보세요.`,
      };

  return (
    <LiveDemo
      title="커버리지 100%인 테스트 세 묶음, 버그를 몇 개 잡나"
      task="뮤테이션 테스트를 실행하고, 뮤턴트를 하나씩 골라 각 테스트 묶음이 어떤 버그를 놓치는지 보세요."
      action={
        <DemoButton variant="primary" onClick={() => setReport(runMutation())} data-action="run-mutation">
          뮤테이션 테스트 실행
        </DemoButton>
      }
    >
      <div>
        <div className="grid grid-cols-6 gap-2 sm:flex sm:flex-wrap">
          {MUTANTS.map((mutant) => (
            <DemoButton
              key={mutant.id}
              variant="outline"
              aria-pressed={focus.id === mutant.id}
              onClick={() => setFocus(mutant)}
              data-action={`mutant-${mutant.id}`}
              className={`max-sm:justify-center max-sm:px-0 ${focus.id === mutant.id ? SELECTED : ""}`}
            >
              {mutant.id}
            </DemoButton>
          ))}
        </div>
        {/* 고른 뮤턴트가 바꾼 줄과, 살아남으면 놓치는 버그. 골라도 높이가 변하지 않는다 */}
        <div className="mt-3 rounded-md bg-[#24292e] px-4 py-3 font-mono text-xs leading-5 text-neutral-200">
          <p className="text-neutral-400">
            src/shipping.ts {focus.line + 1}번째 줄 · {focus.operator}
          </p>
          <div className="mt-1 overflow-x-auto">
            <div className="w-max min-w-full whitespace-pre bg-rose-500/20 text-rose-300">- {SOURCE[focus.line]}</div>
            <div className="w-max min-w-full whitespace-pre bg-emerald-500/20 text-emerald-300">+ {focus.after}</div>
          </div>
        </div>
        <p className="mt-3 h-[4.5rem] text-sm leading-6 text-neutral-600 sm:h-6 dark:text-neutral-400">
          살아남으면 놓치는 버그는 “{focus.meaning}”입니다.
          {report && (survivors.length ? ` 살아남은 묶음: ${survivors.join(", ")}.` : " 세 묶음 모두 잡습니다.")}
        </p>
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>AI가 작성한 테스트</span>
          <span>분기 커버리지</span>
          {MUTANTS.map((mutant) => (
            <span key={mutant.id} className={`text-center font-mono ${focus.id === mutant.id ? "font-semibold text-foreground" : ""}`}>
              {mutant.id}
            </span>
          ))}
          <span className="text-right">잡은 수</span>
        </div>
        {SUITES.map((suite, row) => (
          <div key={suite.id} className={`${ROW} gap-y-2 border-t border-neutral-200 py-3 dark:border-neutral-800`}>
            <span className="col-span-6 font-semibold sm:col-span-1">
              <Term description={suite.origin}>{suite.name}</Term>
            </span>
            <span className="font-mono text-xs tabular-nums max-sm:hidden">
              {report ? `${Math.round((report.coverage[row] / BRANCHES.length) * 100)}%` : <span className="text-neutral-400 dark:text-neutral-500">-</span>}
            </span>
            {/* 좁은 화면에서는 이름 줄 오른쪽에 커버리지와 점수를 함께 적는다 */}
            <span
              className="order-last col-span-6 text-right text-xs text-neutral-600 sm:hidden dark:text-neutral-400"
              aria-hidden
            >
              {report ? `커버리지 ${Math.round((report.coverage[row] / BRANCHES.length) * 100)}% · 잡은 수 ${scores![row]}/${MUTANTS.length}` : "커버리지 - · 잡은 수 -"}
            </span>
            {MUTANTS.map((mutant, column) => (
              <Cell key={mutant.id} label={mutant.id} killed={report ? report.killed[row][column] : null} />
            ))}
            <span className="text-right font-mono text-xs font-semibold tabular-nums max-sm:hidden" data-stat={`score-${suite.id}`}>
              {scores ? `${scores[row]}/${MUTANTS.length}` : <span className="font-normal text-neutral-400 dark:text-neutral-500">-</span>}
            </span>
          </div>
        ))}
      </div>

      <ToneResult outcome={outcome} className="min-h-40 sm:min-h-20" />
    </LiveDemo>
  );
}
