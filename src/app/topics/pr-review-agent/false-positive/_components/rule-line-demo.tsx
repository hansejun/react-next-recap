"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { gate, highestSeverity, type Finding } from "../../_components/review-model";
import { GatePill, SeverityPill } from "../../_components/review-ui";

// 모델을 부르지 않는다. 강의의 오탐 사례를 옮겨, 룰 한 줄이 있을 때 빠지는 지적을 정해 두었다.

const BASE_RULES = [
  "구독 권한은 DB의 subscriptions 테이블로만 판단한다",
  "webhook은 같은 이벤트를 두 번 처리하지 않아야 한다",
  "service_role 키는 서버 코드에서만 쓴다",
];

const INTENT_RULE = "중복 이벤트는 processed_events 테이블에서 막는다. webhook 핸들러 안에 중복 확인이 없어도 정상이다";

interface ReviewedFinding extends Finding {
  /** 의도를 적은 룰이 있으면 리뷰어가 내지 않는 오탐인가 */
  coveredByIntent: boolean;
}

const IDEMPOTENCY_FP: ReviewedFinding = {
  id: "fp",
  severity: "major",
  dimension: "correctness",
  location: "app/api/webhooks/polar/route.ts:4",
  title: "핸들러에 중복 이벤트 확인이 없음",
  coveredByIntent: true,
};

const PULLS: { number: number; title: string; diff: string; findings: ReviewedFinding[] }[] = [
  {
    number: 31,
    title: "webhook 핸들러 정리",
    diff: `const event = await verifySignature(req);
await applySubscription(event);`,
    findings: [IDEMPOTENCY_FP],
  },
  {
    number: 32,
    title: "구독 취소 이벤트 추가",
    diff: `const event = await req.json();
await applySubscription(event);`,
    findings: [
      {
        id: "sig",
        severity: "critical",
        dimension: "security",
        location: "app/api/webhooks/polar/route.ts:3",
        title: "서명을 검증하지 않고 요청 본문을 그대로 믿음",
        coveredByIntent: false,
      },
      IDEMPOTENCY_FP,
    ],
  },
];

export function RuleLineDemo() {
  const [withIntent, setWithIntent] = useState(false);
  const [touched, setTouched] = useState(false);
  const reviewed = PULLS.map((pull) => pull.findings.filter((finding) => !(withIntent && finding.coveredByIntent)));

  const outcome: Outcome = !touched
    ? {
        tone: "bad",
        label: "오탐",
        text: "#31은 의도한 설계인데 major를 받아 사람에게 갑니다. 아래 버튼으로 룰 한 줄을 더해 보세요.",
      }
    : withIntent
      ? {
          tone: "good",
          label: "오탐만 빠짐",
          text: "#31은 지적이 없어져 자동 머지로 갑니다. #32의 서명 검증 누락(critical)은 룰과 관계가 없으므로 그대로 잡힙니다.",
        }
      : {
          tone: "bad",
          label: "오탐",
          text: "룰을 빼면 두 PR 모두 중복 확인이 없다는 major를 다시 받습니다. 리뷰어는 diff 밖에 있는 processed_events를 모릅니다.",
        };

  return (
    <LiveDemo
      title="의도한 설계를 룰 한 줄로 알려 주기"
      task="룰 4를 더하고, 두 PR에서 어떤 지적이 빠지고 어떤 지적이 남는지 보세요."
    >
      <div className="rounded-md border border-neutral-200 px-3 py-2 text-sm dark:border-neutral-800">
        <p className="text-xs text-neutral-500">리뷰 룰 파일</p>
        <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-[13px] leading-5">
          {BASE_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
          <li className={withIntent ? `rounded px-1 ${DEMO_TONE.good.pill}` : "text-neutral-400 line-through dark:text-neutral-600"}>
            {INTENT_RULE}
          </li>
        </ol>
        <DemoButton
          variant={touched ? "outline" : "primary"}
          className="mt-3"
          aria-pressed={withIntent}
          onClick={() => {
            setWithIntent((value) => !value);
            setTouched(true);
          }}
          data-action="toggle-intent-rule"
        >
          {withIntent ? "룰 4 빼기" : "룰 4 더하기"}
        </DemoButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {PULLS.map((pull, index) => {
          const findings = reviewed[index];
          return (
            <div key={pull.number} className="rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
              <p className="text-[13px] leading-5">
                <span className="font-mono text-neutral-500">#{pull.number}</span> {pull.title}
              </p>
              <pre className="mt-2 overflow-x-auto rounded bg-neutral-100 px-2 py-1.5 font-mono text-xs leading-5 dark:bg-neutral-900">
                {pull.diff}
              </pre>
              {/* 지적이 빠져도 높이가 변하지 않게 두 줄 자리를 남긴다 */}
              <ul className="mt-2 min-h-[3.25rem] space-y-1 text-xs leading-5">
                {pull.findings.map((finding) => {
                  const shown = findings.includes(finding);
                  return (
                    <li key={finding.id} className={`flex items-start gap-2 ${shown ? "" : "opacity-45"}`}>
                      <SeverityPill severity={finding.severity} />
                      <span className={shown ? "" : "line-through"}>
                        {finding.title}
                        {!shown && " (룰 4로 빠짐)"}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <dl className="mt-2 grid grid-cols-[6rem_1fr] items-center gap-y-1 border-t border-neutral-200 pt-2 text-xs dark:border-neutral-800">
                <dt className="text-neutral-500">가장 높은 등급</dt>
                <dd>
                  <SeverityPill severity={highestSeverity(findings)} />
                </dd>
                <dt className="text-neutral-500">게이트</dt>
                <dd>
                  <GatePill action={gate(findings)} />
                </dd>
              </dl>
            </div>
          );
        })}
      </div>
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
