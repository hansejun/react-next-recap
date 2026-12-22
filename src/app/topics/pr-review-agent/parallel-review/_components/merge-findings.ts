import { atLeast, type Finding, type Severity } from "../../_components/review-model";

// 관점별 서브에이전트 세 개가 낸 지적을 PR 요약 하나로 합치는 단계.
// 모델을 부르지 않는다. 강의에서 말한 겹침, 등급 부풀림, 오탐을 한 PR에 모아 정해 둔 예다.

/** 서브에이전트가 낸 지적 하나와, 취합 단계가 쓰는 정보 */
export interface RawFinding extends Finding {
  /** 16.1의 등급 기준표로 다시 매긴 등급 */
  rubricSeverity: Severity;
  /** 검증 단계가 반박에 성공한 이유. 없으면 진짜 문제로 남는다 */
  rejectedBecause?: string;
}

export const RAW_FINDINGS: RawFinding[] = [
  {
    id: "A",
    dimension: "correctness",
    severity: "major",
    rubricSeverity: "major",
    location: "app/checkout/success/page.tsx:18",
    title: "결제 완료 페이지 도착만 보고 구독 권한을 줌",
  },
  {
    id: "B",
    dimension: "security",
    severity: "critical",
    rubricSeverity: "major",
    location: "app/checkout/success/page.tsx:18",
    title: "주소를 직접 입력하면 결제 없이 권한을 얻음",
  },
  {
    id: "C",
    dimension: "security",
    severity: "critical",
    rubricSeverity: "critical",
    location: "components/admin-panel.tsx:3",
    title: "service_role 키를 쓰는 모듈을 클라이언트 컴포넌트가 import함",
  },
  {
    id: "D",
    dimension: "conventions",
    severity: "major",
    rubricSeverity: "nit",
    location: "components/paywall.tsx:15",
    title: "변수 이름 d가 무엇을 담는지 알 수 없음",
  },
  {
    id: "E",
    dimension: "correctness",
    severity: "major",
    rubricSeverity: "major",
    location: "components/paywall.tsx:22",
    title: "trialEndsAt이 null이면 남은 기간 계산이 깨짐",
    rejectedBecause: "trialEndsAt은 Date 타입이고, NOT NULL 열에서 읽습니다",
  },
  {
    id: "F",
    dimension: "correctness",
    severity: "minor",
    rubricSeverity: "minor",
    location: "lib/stats.ts:8",
    title: "빈 배열이면 평균이 NaN이 됨",
  },
  {
    id: "G",
    dimension: "conventions",
    severity: "minor",
    rubricSeverity: "minor",
    location: "lib/stats.ts:8",
    title: "빈 배열을 막는 조건이 없음",
  },
];

export interface MergeSteps {
  dedupe: boolean;
  recalibrate: boolean;
  verify: boolean;
}

export interface MergedRow {
  finding: RawFinding;
  /** 취합한 뒤의 등급 */
  severity: Severity;
  /** 요약에서 빠진 이유. 남은 지적은 null */
  dropped: null | { reason: "duplicate"; into: string } | { reason: "rejected" };
}

export function mergeFindings(raw: RawFinding[], steps: MergeSteps): MergedRow[] {
  // 1. 등급 재조정: 관점별 에이전트는 자기 관점의 문제를 높게 매기므로 기준표의 등급으로 바꾼다
  const rows: MergedRow[] = raw.map((finding) => ({
    finding,
    severity: steps.recalibrate ? finding.rubricSeverity : finding.severity,
    dropped: null,
  }));

  // 2. 중복 제거: 같은 줄의 지적은 먼저 나온 것 하나로 합치고, 등급은 둘 중 높은 쪽을 남긴다
  if (steps.dedupe) {
    const keptAt = new Map<string, MergedRow>();
    for (const row of rows) {
      const kept = keptAt.get(row.finding.location);
      if (!kept) {
        keptAt.set(row.finding.location, row);
        continue;
      }
      row.dropped = { reason: "duplicate", into: kept.finding.id };
      if (atLeast(row.severity, kept.severity)) kept.severity = row.severity;
    }
  }

  // 3. 검증: 다른 에이전트가 반박에 성공한 지적을 뺀다
  if (steps.verify) {
    for (const row of rows) {
      if (!row.dropped && row.finding.rejectedBecause) row.dropped = { reason: "rejected" };
    }
  }
  return rows;
}
