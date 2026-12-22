"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { EDITS, POLICIES, judge, type Judgement, type Policy } from "./edit-policy";

const JUDGEMENT: Record<Judgement, string> = { correct: "판단 일치", missed: "누락", overblocked: "과차단" };

// 표의 열: 편집, 사람의 판단, 기록된 판정, 비교. 좁은 화면에서는 편집을 윗줄에 둔다
const ROW = "grid grid-cols-3 items-center gap-x-2 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_5rem_8rem_5.5rem]";

export function ObserveDemo() {
  const [policy, setPolicy] = useState<Policy | null>(null);
  const judgements = policy && EDITS.map((edit) => judge(policy, edit));
  const count = (target: Judgement) => judgements?.filter((item) => item === target).length ?? 0;
  const missed = count("missed");
  const overblocked = count("overblocked");

  const outcome: Outcome = !policy
    ? { tone: "neutral", label: "해 볼 일", text: "조건을 고르면 편집 여섯 건의 판정을 기록합니다. 실제로 막지는 않습니다." }
    : missed + overblocked === 0
      ? { tone: "good", label: "일치", text: "여섯 건 모두 사람의 판단과 같습니다. 다만 이 여섯 건을 보며 고른 조건이므로, 다른 편집으로 한 번 더 확인한 뒤에 차단합니다." }
      : { tone: "bad", label: "아직 차단하지 않음", text: `누락 ${missed}건, 과차단 ${overblocked}건입니다. ${overblocked > 0 ? "바로 차단하면 관계없는 작업이 막히고, 막아야 할 작업도 통과합니다." : "관계없는 작업은 막지 않지만, 막아야 할 작업이 아직 통과합니다."}` };

  return (
    <LiveDemo title="막지 않고 판정만 기록하기" task="조건을 위에서부터 하나씩 골라, 누락과 과차단이 어떻게 달라지는지 보세요.">
      <div className="flex flex-col items-start gap-2">
        {POLICIES.map((item, index) => (
          <DemoButton
            key={item.id}
            variant={index === 0 && !policy ? "primary" : "outline"}
            aria-pressed={policy?.id === item.id}
            className={policy?.id === item.id ? SELECTED : ""}
            onClick={() => setPolicy(item)}
            data-action={`policy-${item.id}`}
          >
            {index + 1}. {item.name}
          </DemoButton>
        ))}
      </div>
      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>편집</span>
          <span>사람의 판단</span>
          <span>기록된 판정</span>
          <span>비교</span>
        </div>
        {EDITS.map((edit, index) => {
          const judgement = judgements?.[index];
          return (
            <div key={edit.file} className={`${ROW} border-t border-neutral-200 py-2.5 dark:border-neutral-800`}>
              <span className="col-span-3 min-w-0 sm:col-span-1">
                <span className="block font-mono text-xs font-semibold">{edit.file}</span>
                <span className="text-xs text-neutral-600 dark:text-neutral-400">{edit.work}</span>
              </span>
              <span className="text-xs">{edit.shouldBlock ? "막아야 함" : "허용"}</span>
              <span className="font-mono text-xs">{!policy ? "-" : policy.blocks(edit) ? "WOULD BLOCK" : "ALLOW"}</span>
              <span
                className={`w-fit rounded px-1.5 text-xs leading-5 font-semibold ${DEMO_TONE[!judgement ? "neutral" : judgement === "correct" ? "good" : "bad"].pill}`}
              >
                {judgement ? JUDGEMENT[judgement] : "실행 전"}
              </span>
            </div>
          );
        })}
      </div>
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
