"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, TestList, ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { runTests, type TestOutcome } from "../../../frontend-testing/_components/mini-test";
import { TESTS, useEmptyScanInput, useScanInput } from "./scan-input";

type Body = "empty" | "original";

export function EmptyHookDemo() {
  const [result, setResult] = useState<{ body: Body; outcomes: TestOutcome[] } | null>(null);

  const run = async (body: Body) => {
    const hook = body === "empty" ? useEmptyScanInput : useScanInput;
    setResult({ body, outcomes: await runTests(TESTS, () => hook) });
  };

  const outcome: Outcome = !result
    ? { tone: "neutral", label: "해 볼 일", text: "훅의 본문을 비우면 스캔해도 아무 일이 일어나지 않습니다. 두 테스트가 이것을 알아채는지 확인하세요." }
    : result.body === "empty"
      ? { tone: "bad", label: "놓침", text: "수정 전 테스트는 훅이 비어 있어도 통과합니다. 실제 훅을 실행한 테스트만 실패해 문제를 알립니다." }
      : { tone: "neutral", label: "구분 안 됨", text: "훅이 제대로 동작하면 두 테스트가 모두 통과합니다. 통과 표시만으로는 어느 테스트가 훅을 검사하는지 알 수 없습니다." };

  return (
    <LiveDemo title="훅 본문을 비워도 통과하는 테스트" task="useScanInput의 본문을 비우고, 두 테스트 중 어느 쪽이 실패하는지 보세요.">
      <div className="flex flex-wrap gap-2">
        {(["empty", "original"] as const).map((body) => (
          <DemoButton
            key={body}
            variant={body === "empty" && !result ? "primary" : "outline"}
            aria-pressed={result?.body === body}
            className={result?.body === body ? SELECTED : ""}
            onClick={() => run(body)}
            data-action={`hook-${body}`}
          >
            {body === "empty" ? "본문을 비우고 테스트" : "원래 훅으로 테스트"}
          </DemoButton>
        ))}
      </div>
      <TestList title="useScanInput.test.ts" names={TESTS.map((test) => test.name)} outcomes={result?.outcomes ?? null} />
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
