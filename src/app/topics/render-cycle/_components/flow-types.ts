// 흐름 도식과 실행 기록이 함께 쓰는 타입

/** 이벤트 루프(태스크·큐) / React(렌더·커밋·effect) / 브라우저(프레임·페인트) */
export type Lane = "loop" | "react" | "browser";

export const LANES: { id: Lane; label: string }[] = [
  { id: "loop", label: "이벤트 루프" },
  { id: "react", label: "React" },
  { id: "browser", label: "브라우저" },
];

export const LANE_BAR: Record<Lane, string> = {
  loop: "bg-sky-500",
  react: "bg-amber-400",
  browser: "bg-emerald-500",
};

/** 흐름 재생기의 한 단계 */
export interface FlowStep {
  /** 이 단계가 속한 태스크나 프레임. 이어지는 같은 값은 하나의 묶음으로 그린다. */
  group: string;
  lane: Lane;
  title: string;
  detail: string;
  /** 이 순간 대기 중인 마이크로태스크 */
  micro?: string[];
  /** 이 순간 대기 중인 태스크 */
  tasks?: string[];
  dom: string;
  screen: string;
  /** 문제가 생기는 단계 */
  bad?: boolean;
  /** 이 단계 다음에 되돌아가는 단계 번호 (무한 반복, 1부터) */
  backTo?: number;
}

export interface FlowScenario {
  id: string;
  label: string;
  steps: FlowStep[];
}

/** 데모를 실제로 실행하며 기록한 한 구간. 시각은 클릭 기준 ms */
export interface TraceEntry {
  lane: Lane;
  label: string;
  start: number;
  end: number;
}
