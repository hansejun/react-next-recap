"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../../frontend-testing/_components/demo-ui";
import { atLeast, countBySeverity, SEVERITIES } from "../../_components/review-model";
import { SeverityPill } from "../../_components/review-ui";
import { mergeFindings, RAW_FINDINGS, type MergeSteps } from "./merge-findings";

const STEPS: { key: keyof MergeSteps; name: string }[] = [
  { key: "dedupe", name: "1. 중복 제거" },
  { key: "recalibrate", name: "2. 등급 재조정" },
  { key: "verify", name: "3. 검증 단계" },
];

// 표의 열: 지적, 관점, 등급, 요약에 남는지. 좁은 화면에서는 지적을 윗줄에 둔다
const ROW = "grid grid-cols-3 items-center gap-x-2 gap-y-1 sm:grid-cols-[minmax(0,1fr)_6.5rem_7.5rem_7rem]";

export function MergeFindingsDemo() {
  const [steps, setSteps] = useState<MergeSteps>({ dedupe: false, recalibrate: false, verify: false });
  const rows = mergeFindings(RAW_FINDINGS, steps);
  const kept = rows.filter((row) => !row.dropped).map((row) => ({ ...row.finding, severity: row.severity }));
  const counts = countBySeverity(kept);
  // 요약의 "주의 필요"에는 critical과 major만 올라간다 (16.1)
  const attention = kept.filter((finding) => atLeast(finding.severity, "major")).length;
  const touched = steps.dedupe || steps.recalibrate || steps.verify;

  const outcome: Outcome = !touched
    ? {
        tone: "bad",
        label: "그대로 합침",
        text: `세 에이전트의 지적 ${RAW_FINDINGS.length}개를 그대로 올리면 요약의 "주의 필요"가 ${attention}개입니다. 같은 줄을 두 번 지적했고, 이름 지적도 major입니다.`,
      }
    : attention === 2
      ? {
          tone: "good",
          label: "요약 정리됨",
          text: `"주의 필요"가 ${attention}개로 줄었습니다. 남은 것은 결제 권한(major)과 키 노출(critical)뿐이고, 나머지는 인라인 코멘트로만 남습니다.`,
        }
      : {
          tone: "neutral",
          label: "아직 남음",
          text: `"주의 필요"가 ${attention}개입니다. ${!steps.recalibrate ? "등급을 다시 매기지 않아 security가 매긴 critical과 이름 지적의 major가 그대로입니다." : "검증하지 않은 오탐이 아직 major로 남아 있습니다."}`,
        };

  return (
    <LiveDemo
      title="세 관점의 지적을 PR 요약 하나로 합치기"
      task="취합 단계를 하나씩 켜고, 요약의 &quot;주의 필요&quot; 개수가 어떻게 줄어드는지 보세요."
      action={
        <DemoButton variant="quiet" onClick={() => setSteps({ dedupe: false, recalibrate: false, verify: false })}>
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        {STEPS.map((step, index) => (
          <DemoButton
            key={step.key}
            variant={index === 0 && !touched ? "primary" : "outline"}
            aria-pressed={steps[step.key]}
            className={steps[step.key] ? SELECTED : ""}
            onClick={() => setSteps((prev) => ({ ...prev, [step.key]: !prev[step.key] }))}
            data-action={`merge-${step.key}`}
          >
            {step.name} {steps[step.key] ? "켬" : "끔"}
          </DemoButton>
        ))}
      </div>
      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>지적</span>
          <span>관점</span>
          <span>등급</span>
          <span>요약에</span>
        </div>
        {rows.map((row) => {
          const changed = row.severity !== row.finding.severity;
          return (
            <div
              key={row.finding.id}
              className={`${ROW} border-t border-neutral-200 py-2 dark:border-neutral-800 ${row.dropped ? "opacity-45" : ""}`}
            >
              <span className="col-span-3 min-w-0 sm:col-span-1">
                <span className="block font-mono text-xs text-neutral-500">
                  {row.finding.id} · {row.finding.location}
                </span>
                <span className={`block text-[13px] leading-5 ${row.dropped ? "line-through" : ""}`}>{row.finding.title}</span>
                {/* 반박 이유가 있는 줄은 자리를 미리 남겨, 검증을 켜도 높이가 변하지 않게 한다 */}
                {row.finding.rejectedBecause && (
                  <span className="block min-h-4 text-xs leading-4 text-neutral-600 dark:text-neutral-400">
                    {row.dropped?.reason === "rejected" ? `반박: ${row.finding.rejectedBecause}` : ""}
                  </span>
                )}
              </span>
              <span className="font-mono text-xs">{row.finding.dimension}</span>
              <span className="flex items-center gap-1 text-xs">
                {/* 좁은 화면에서는 칸이 좁아 바뀌기 전 등급을 숨긴다 */}
                {changed && <span className="font-mono text-neutral-500 line-through max-sm:hidden">{row.finding.severity}</span>}
                <SeverityPill severity={row.severity} />
              </span>
              <span className="text-xs">
                {!row.dropped ? "남음" : row.dropped.reason === "duplicate" ? `${row.dropped.into}에 합침` : "검증에서 빠짐"}
              </span>
            </div>
          );
        })}
      </div>
      <p className="font-mono text-xs text-neutral-600 tabular-nums dark:text-neutral-400">
        심각도 집계: {SEVERITIES.map((severity) => `${severity} ${counts[severity]}`).join(" · ")} | 주의 필요 {attention}개
      </p>
      <ToneResult outcome={outcome} className="min-h-28 sm:min-h-20" />
    </LiveDemo>
  );
}
