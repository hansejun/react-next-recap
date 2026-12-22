"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import type { TestOutcome } from "../../_components/mini-test";
import { StatusPill, ToneResult, type Outcome } from "../../_components/demo-ui";
import { AGENT_TESTS, after, before, runAgentTests } from "./red-check";

// 에이전트가 "RED 확인"이라고 보고한 테스트 넷을 수정 전 구현과 구현 후 코드에 각각 실행한다.
// TDD에서 새 테스트는 수정 전 코드에서 실패해야 한다. 통과하면 그 테스트는 새 규칙을 검증하지 않는다.

// 표의 열: 테스트, 에이전트 보고, 수정 전 코드, 구현 후 코드. 머리줄과 모든 행이 같은 열을 쓴다
const ROW = "grid grid-cols-3 items-center gap-x-2 sm:grid-cols-[minmax(0,1fr)_6rem_6rem_6rem]";

function Cell({ outcome }: { outcome: TestOutcome | undefined }) {
  if (!outcome) return <StatusPill status="idle">실행 전</StatusPill>;
  return <StatusPill status={outcome.pass ? "pass" : "fail"}>{outcome.pass ? "통과" : "실패"}</StatusPill>;
}

export function RedCheckDemo() {
  const [beforeRun, setBeforeRun] = useState<TestOutcome[] | null>(null);
  const [afterRun, setAfterRun] = useState<TestOutcome[] | null>(null);

  const redCount = beforeRun?.filter((outcome) => !outcome.pass).length ?? 0;
  const greenCount = afterRun?.filter((outcome) => outcome.pass).length ?? 0;
  const total = AGENT_TESTS.length;

  let outcome: Outcome;
  if (!beforeRun && !afterRun) {
    outcome = {
      tone: "neutral",
      label: "해 볼 일",
      text: "“수정 전 코드에서 실행”을 누르세요. 에이전트는 네 테스트 모두 수정 전에 실패하는 것을 확인했다고 보고했습니다.",
    };
  } else if (beforeRun && !afterRun) {
    outcome = {
      tone: "bad",
      label: "결과",
      text: `수정 전 코드에서 실패한 테스트는 ${total}개 중 ${redCount}개입니다. 나머지는 회원 규칙이 없어도 통과하므로, 보고와 달리 red 단계를 거치지 않았습니다.`,
    };
  } else if (!beforeRun && afterRun) {
    outcome = {
      tone: "neutral",
      label: "결과",
      text: `구현 후에는 ${total}개 중 ${greenCount}개가 통과합니다. 이 결과만으로는 어느 테스트가 회원 규칙을 검증하는지 알 수 없습니다. 수정 전 코드에서도 실행해 보세요.`,
    };
  } else {
    outcome = {
      tone: "bad",
      label: "결과",
      text: `구현 후에는 ${greenCount}개가 모두 통과하지만, 수정 전에 실패한 테스트는 ${redCount}개뿐입니다. 회원 규칙을 실제로 검증하는 테스트는 이 ${redCount}개입니다.`,
    };
  }

  return (
    <LiveDemo
      title="에이전트가 “RED 확인”이라고 보고한 테스트 넷"
      task="두 버튼으로 같은 테스트를 수정 전 코드와 구현 후 코드에 실행하고, 수정 전에 실제로 실패한 테스트가 몇 개인지 보세요."
      action={
        <DemoButton variant="quiet" onClick={() => (setBeforeRun(null), setAfterRun(null))} data-action="reset">
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" onClick={() => setBeforeRun(runAgentTests(before))} data-action="run-before">
          수정 전 코드에서 실행
        </DemoButton>
        <DemoButton variant="outline" onClick={() => setAfterRun(runAgentTests(after))} data-action="run-after">
          구현 후 코드에서 실행
        </DemoButton>
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>에이전트가 쓴 테스트</span>
          <span>에이전트 보고</span>
          <span>수정 전 코드</span>
          <span>구현 후 코드</span>
        </div>
        {AGENT_TESTS.map((test, index) => {
          const failedBefore = beforeRun ? !beforeRun[index].pass : null;
          return (
            <div key={test.name} className={`${ROW} gap-y-2 border-t border-neutral-200 py-3 dark:border-neutral-800`}>
              <div className="col-span-3 min-w-0 sm:col-span-1">
                <p className="font-medium">
                  <Term description={test.why}>{test.name}</Term>
                </p>
                <p className="mt-1 font-mono text-xs break-all text-neutral-500 dark:text-neutral-400">
                  {test.code}
                </p>
                {/* 수정 전에 통과한 테스트에만 이유를 적는다. 자리는 늘 남겨 높이가 변하지 않게 한다 */}
                <p className="mt-1 min-h-4 text-xs leading-4 text-rose-700 dark:text-rose-400">
                  {failedBefore === false ? "회원 규칙이 없어도 통과함" : ""}
                </p>
              </div>
              <span className="flex flex-col gap-1 text-xs sm:block">
                <span className="text-neutral-500 sm:hidden">에이전트 보고</span>
                <StatusPill status="idle">RED 확인</StatusPill>
              </span>
              <span className="flex flex-col gap-1 text-xs sm:block">
                <span className="text-neutral-500 sm:hidden">수정 전 코드</span>
                <Cell outcome={beforeRun?.[index]} />
              </span>
              <span className="flex flex-col gap-1 text-xs sm:block">
                <span className="text-neutral-500 sm:hidden">구현 후 코드</span>
                <Cell outcome={afterRun?.[index]} />
              </span>
            </div>
          );
        })}
      </div>

      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
