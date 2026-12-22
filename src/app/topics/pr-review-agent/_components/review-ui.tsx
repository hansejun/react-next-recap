import type { ReactNode } from "react";
import { DEMO_TONE, type DemoTone } from "@/components/live-demo";
import { GATE_LABEL, SEVERITY_TONE, type GateAction, type Severity } from "./review-model";

// 이 주제의 데모가 함께 쓰는 작은 표시 부품. 색만으로 구분하지 않도록 항상 글자를 함께 적는다.

// 등급 이름(영어)은 고정폭 글꼴로, 한국어 라벨은 본문 글꼴로 적는다
function Pill({ tone, mono = false, children }: { tone: DemoTone; mono?: boolean; children: ReactNode }) {
  return (
    <span
      className={`inline-block h-5 shrink-0 rounded px-1.5 text-xs leading-5 font-semibold whitespace-nowrap ${mono ? "font-mono" : ""} ${DEMO_TONE[tone].pill}`}
    >
      {children}
    </span>
  );
}

/** 심각도 한 칸. 값이 없을 때의 글자는 쓰는 쪽이 정한다(지적 없음, 실행 전) */
export function SeverityPill({ severity, empty = "없음" }: { severity: Severity | null; empty?: string }) {
  if (!severity) return <Pill tone="neutral">{empty}</Pill>;
  return (
    <Pill tone={SEVERITY_TONE[severity]} mono>
      {severity}
    </Pill>
  );
}

const GATE_TONE: Record<GateAction, DemoTone> = { human: "bad", "auto-approve": "good", "auto-merge": "good" };

/** 게이트가 고른 행동 */
export function GatePill({ action }: { action: GateAction | null }) {
  if (!action) return <Pill tone="neutral">실행 전</Pill>;
  return <Pill tone={GATE_TONE[action]}>{GATE_LABEL[action]}</Pill>;
}
