"use client";

import { useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, TestList, ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { runTests, type TestOutcome } from "../../../frontend-testing/_components/mini-test";
import { TESTS, guardKept, guardRemoved, original, type CreateEditor } from "./store-editor";

const VERSIONS: { id: string; name: string; createEditor: CreateEditor }[] = [
  { id: "removed", name: "유효성 검사 추가, 중복 방지 삭제", createEditor: guardRemoved },
  { id: "kept", name: "유효성 검사 추가, 중복 방지 유지", createEditor: guardKept },
  { id: "original", name: "처음 만든 코드", createEditor: original },
];

export function SaveTestDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<TestOutcome[] | null>(null);
  const latest = useRef("");

  const run = async (version: (typeof VERSIONS)[number]) => {
    latest.current = version.id;
    setSelected(version.id);
    const result = await runTests(TESTS, () => version.createEditor);
    // 빠르게 이어 누르면 마지막에 고른 코드의 결과만 보여 준다
    if (latest.current === version.id) setOutcomes(result);
  };

  const failed = outcomes?.filter((item) => !item.pass).length ?? 0;
  const outcome: Outcome = !outcomes
    ? { tone: "neutral", label: "해 볼 일", text: "첫 번째 버튼을 누르면 예전 요구사항을 담은 테스트 세 개를 바로 실행합니다." }
    : failed > 0
      ? {
          tone: "bad",
          label: "실패",
          text: "예전에 정한 동작이 깨진 것을 테스트가 알렸습니다. “기대 1, 실제 2”가 AI에게 전달되므로 요구사항을 다시 설명하지 않아도 됩니다.",
        }
      : { tone: "good", label: "통과", text: "예전에 정한 동작 세 가지가 그대로 남아 있습니다." };

  return (
    <LiveDemo
      title="예전 요구사항을 담은 테스트"
      task="중복 방지를 삭제한 코드를 골라, 어느 테스트가 실패하는지 보세요."
    >
      <div className="flex flex-wrap gap-2">
        {VERSIONS.map((version, index) => (
          <DemoButton
            key={version.id}
            variant={index === 0 && !selected ? "primary" : "outline"}
            aria-pressed={selected === version.id}
            className={selected === version.id ? SELECTED : ""}
            onClick={() => run(version)}
            data-action={`test-${version.id}`}
          >
            {version.name}
          </DemoButton>
        ))}
      </div>
      <TestList title="save-store.test.ts" names={TESTS.map((test) => test.name)} outcomes={outcomes} />
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
