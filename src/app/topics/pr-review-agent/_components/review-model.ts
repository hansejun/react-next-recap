import type { DemoTone } from "@/components/live-demo";

// 이 주제의 데모와 글이 함께 쓰는 리뷰 결과의 모양과 게이트 규칙.
// 16.1에서 정한 심각도와 판정을 16.2(취합), 16.3(게이트), 16.4(오탐)가 그대로 읽는다.

export type Severity = "critical" | "major" | "minor" | "nit";

/** 높은 등급부터. 게이트는 이 순서로 PR에서 가장 높은 등급을 찾는다 */
export const SEVERITIES: Severity[] = ["critical", "major", "minor", "nit"];

/** 리뷰 관점. 강의의 MVP는 10개 중 이 세 개로 시작한다 */
export type Dimension = "correctness" | "security" | "conventions";

export interface Finding {
  id: string;
  severity: Severity;
  dimension: Dimension;
  /** 인라인 코멘트를 달 위치 */
  location: string;
  title: string;
}

/** PR 요약의 첫 줄. 강의는 세 가지에서 더 늘리지 않는다 */
export type Verdict = "Approve" | "Changes Requested" | "Blocked";

export type GateAction = "human" | "auto-approve" | "auto-merge";

export interface GatePolicy {
  id: string;
  name: string;
  /** 가장 높은 등급이 이 등급 이상이면 자동으로 아무것도 하지 않고 사람을 부른다 */
  humanFrom: Severity;
  /** nit만 있거나 지적이 없을 때 머지까지 맡길지 */
  autoMerge: boolean;
}

export const DEFAULT_POLICY: GatePolicy = { id: "default", name: "강의의 기본 정책", humanFrom: "major", autoMerge: true };

function rank(severity: Severity) {
  return SEVERITIES.indexOf(severity);
}

/** a가 b와 같거나 더 높은 등급인가 */
export function atLeast(a: Severity, b: Severity) {
  return rank(a) <= rank(b);
}

export function highestSeverity(findings: Finding[]): Severity | null {
  return SEVERITIES.find((severity) => findings.some((finding) => finding.severity === severity)) ?? null;
}

export function countBySeverity(findings: Finding[]): Record<Severity, number> {
  const counts = { critical: 0, major: 0, minor: 0, nit: 0 };
  for (const finding of findings) counts[finding.severity] += 1;
  return counts;
}

export function verdict(findings: Finding[]): Verdict {
  const top = highestSeverity(findings);
  if (top === "critical") return "Blocked";
  if (top === "major") return "Changes Requested";
  return "Approve";
}

/** 게이트는 새로 판단하지 않는다. 리뷰가 매긴 등급 중 가장 높은 것만 읽고 분기한다 */
export function gate(findings: Finding[], policy: GatePolicy = DEFAULT_POLICY): GateAction {
  const top = highestSeverity(findings);
  if (top && atLeast(top, policy.humanFrom)) return "human";
  // nit만 있거나 지적이 없으면 사람을 부를 가치가 없는 PR로 본다
  if (policy.autoMerge && (top === null || top === "nit")) return "auto-merge";
  return "auto-approve";
}

export const GATE_LABEL: Record<GateAction, string> = {
  human: "사람 리뷰",
  "auto-approve": "자동 승인",
  "auto-merge": "자동 머지",
};

/** 등급 표시의 색. 데모 공통 색(DEMO_TONE)만 쓰고, 사람을 불러야 하는 major 이상만 문제 색으로 칠한다 */
export const SEVERITY_TONE: Record<Severity, DemoTone> = {
  critical: "bad",
  major: "bad",
  minor: "neutral",
  nit: "neutral",
};
