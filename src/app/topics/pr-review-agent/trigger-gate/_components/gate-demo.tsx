"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { gate, highestSeverity, type Finding, type GateAction, type GatePolicy } from "../../_components/review-model";
import { GatePill, SeverityPill } from "../../_components/review-ui";

// 강의에서 게이트를 시험하려고 올린 PR과 비슷한 네 개. 리뷰 결과(지적)는 정해 둔 값이다
const PULLS: { number: number; title: string; findings: Finding[] }[] = [
  {
    number: 21,
    title: "관리자 패널 추가",
    findings: [
      { id: "1", severity: "critical", dimension: "security", location: "components/admin-panel.tsx:3", title: "service_role 키를 클라이언트에서 import" },
    ],
  },
  {
    number: 22,
    title: "결제 완료 페이지 추가",
    findings: [
      { id: "2", severity: "major", dimension: "correctness", location: "app/checkout/success/page.tsx:18", title: "도착만 보고 구독 권한 부여" },
      { id: "3", severity: "nit", dimension: "conventions", location: "app/checkout/success/page.tsx:9", title: "변수 이름" },
    ],
  },
  {
    number: 23,
    title: "평균 계산 유틸 추가",
    findings: [{ id: "4", severity: "minor", dimension: "correctness", location: "lib/stats.ts:8", title: "빈 배열이면 NaN" }],
  },
  {
    number: 24,
    title: "README 오타 수정",
    findings: [{ id: "5", severity: "nit", dimension: "conventions", location: "README.md:12", title: "문장 끝 마침표" }],
  },
];

// 정책 없음(null)은 게이트를 두지 않고 코멘트만 다는 상태다
const POLICIES: (GatePolicy | null)[] = [
  null,
  { id: "default", name: "강의의 기본 정책", humanFrom: "major", autoMerge: true },
  { id: "first", name: "첫 도입: 자동 머지 끔", humanFrom: "major", autoMerge: false },
  { id: "strict", name: "보수적: minor부터 사람", humanFrom: "minor", autoMerge: false },
];

const COMMAND: Record<GateAction, string> = {
  human: "리뷰 요청만 함",
  "auto-approve": "gh pr review --approve",
  "auto-merge": "approve + merge --auto",
};

// 표의 열: PR, 가장 높은 등급, 게이트, GitHub에서 하는 일. 좁은 화면에서는 PR을 윗줄에 둔다
const ROW = "grid grid-cols-3 items-center gap-x-2 gap-y-1 sm:grid-cols-[minmax(0,1fr)_5rem_6rem_13rem]";

export function GateDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const policy = selected === null ? undefined : (POLICIES.find((item) => (item?.id ?? "none") === selected) ?? null);
  const actions = policy === undefined ? null : PULLS.map((pull) => (policy ? gate(pull.findings, policy) : "human"));
  const humans = actions?.filter((action) => action === "human").length ?? 0;

  const outcome: Outcome =
    policy === undefined
      ? { tone: "neutral", label: "해 볼 일", text: "정책을 고르면 PR 네 개가 각각 어디로 가는지 나옵니다." }
      : policy === null
        ? { tone: "bad", label: "모두 사람에게", text: "코멘트만 달면 오타 수정까지 네 PR 모두 사람이 열어 보고 머지해야 합니다." }
        : {
            tone: humans < PULLS.length ? "good" : "bad",
            label: `사람 ${humans}개`,
            text:
              policy.id === "default"
                ? "#22는 nit도 있지만 가장 높은 등급이 major라 사람에게 갑니다. 오타 수정(#24)은 체크가 통과하면 GitHub이 머지합니다."
                : policy.id === "first"
                  ? "자동 머지를 끄면 #24도 승인까지만 합니다. 머지 버튼은 사람이 누르지만, 리뷰를 기다리지는 않습니다."
                  : "minor부터 사람을 부르면 평균 계산 유틸(#23)도 사람에게 갑니다. 오탐이 줄기 전까지 쓰는 정책입니다.",
          };

  return (
    <LiveDemo title="가장 높은 심각도로 PR 나누기" task="게이트 정책을 위에서부터 골라, 사람에게 가는 PR이 몇 개인지 보세요.">
      <div className="flex flex-col items-start gap-2">
        {POLICIES.map((item, index) => {
          const id = item?.id ?? "none";
          return (
            <DemoButton
              key={id}
              variant={index === 0 && selected === null ? "primary" : "outline"}
              aria-pressed={selected === id}
              className={selected === id ? SELECTED : ""}
              onClick={() => setSelected(id)}
              data-action={`gate-${id}`}
            >
              {index + 1}. {item ? item.name : "게이트 없음: 코멘트만 달기"}
            </DemoButton>
          );
        })}
      </div>
      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>PR</span>
          <span>가장 높은 등급</span>
          <span>게이트</span>
          <span>GitHub Actions가 하는 일</span>
        </div>
        {PULLS.map((pull, index) => {
          const action = actions?.[index] ?? null;
          return (
            <div key={pull.number} className={`${ROW} border-t border-neutral-200 py-2.5 dark:border-neutral-800`}>
              <span className="col-span-3 min-w-0 sm:col-span-1">
                <span className="block text-[13px] leading-5">
                  <span className="font-mono text-neutral-500">#{pull.number}</span> {pull.title}
                </span>
                <span className="block text-xs text-neutral-600 dark:text-neutral-400">
                  {pull.findings.map((finding) => `[${finding.severity}] ${finding.title}`).join(" · ")}
                </span>
              </span>
              <span>
                <SeverityPill severity={highestSeverity(pull.findings)} />
              </span>
              <span>
                <GatePill action={action} />
              </span>
              <span className="font-mono text-xs">{action ? COMMAND[action] : "-"}</span>
            </div>
          );
        })}
      </div>
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
