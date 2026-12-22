"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { gate, type Finding, type Severity } from "../../_components/review-model";
import { GatePill, SeverityPill } from "../../_components/review-ui";

type Rubric = "words" | "examples";

const RUBRIC_NAME: Record<Rubric, string> = {
  words: "등급 이름과 한 줄 설명만",
  examples: "등급마다 이 서비스의 예시",
};

// 같은 PR을 세 번 리뷰했을 때 같은 지적에 매긴 등급.
// 모델을 실제로 부르지 않는다. 강의에서 말한 "어떤 날은 major, 어떤 날은 minor"를 옮기려고 정해 둔 값이다.
const RUNS: Record<Rubric, Severity[]> = {
  words: ["major", "minor", "major"],
  examples: ["major", "major", "major"],
};

const FINDING: Omit<Finding, "severity"> = {
  id: "checkout-grant",
  dimension: "correctness",
  location: "app/checkout/success/page.tsx:18",
  title: "결제 완료 페이지에 도착하면 바로 구독 권한을 줌",
};

export function SeverityDriftDemo() {
  const [rubric, setRubric] = useState<Rubric | null>(null);
  const runs = rubric ? RUNS[rubric] : null;
  const actions = runs?.map((severity) => gate([{ ...FINDING, severity }]));
  const differs = actions ? new Set(actions).size > 1 : false;

  const outcome: Outcome = !rubric
    ? { tone: "neutral", label: "해 볼 일", text: "기준을 고르면 같은 PR을 세 번 리뷰한 결과가 나옵니다." }
    : differs
      ? {
          tone: "bad",
          label: "게이트가 흔들림",
          text: "코드는 그대로인데 2회차만 minor를 받아 자동 승인됐습니다. 게이트는 등급만 읽기 때문에 등급이 바뀌면 행동도 바뀝니다.",
        }
      : {
          tone: "good",
          label: "세 번 모두 같음",
          text: "기준표에 \"리다이렉트만 보고 권한 부여 → major\" 예시가 있어 세 번 모두 major입니다. 게이트도 세 번 모두 사람을 부릅니다.",
        };

  return (
    <LiveDemo title="같은 PR을 세 번 리뷰하기" task="리뷰어에게 줄 등급 기준을 고르고, 세 번의 결과가 같은지 보세요.">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(RUBRIC_NAME) as Rubric[]).map((item, index) => (
          <DemoButton
            key={item}
            variant={index === 0 && !rubric ? "primary" : "outline"}
            aria-pressed={rubric === item}
            className={rubric === item ? SELECTED : ""}
            onClick={() => setRubric(item)}
            data-action={`rubric-${item}`}
          >
            {RUBRIC_NAME[item]}
          </DemoButton>
        ))}
      </div>
      <div className="rounded-md border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-800">
        <p className="font-mono text-xs text-neutral-500">{FINDING.location}</p>
        <p>{FINDING.title}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="rounded-md border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-800">
            <p className="text-xs text-neutral-500">{index + 1}회차 리뷰</p>
            <dl className="mt-1 grid grid-cols-[3rem_1fr] items-center gap-y-1 text-xs">
              <dt className="text-neutral-500">등급</dt>
              <dd>{runs ? <SeverityPill severity={runs[index]} /> : <SeverityPill severity={null} empty="실행 전" />}</dd>
              <dt className="text-neutral-500">게이트</dt>
              <dd>
                <GatePill action={actions?.[index] ?? null} />
              </dd>
            </dl>
          </div>
        ))}
      </div>
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
      <p className="text-xs leading-5 text-neutral-500">
        모델을 호출하지 않습니다. 회차별 등급은 강의에서 설명한 현상을 보여 주려고 정해 둔 값입니다.
      </p>
    </LiveDemo>
  );
}
