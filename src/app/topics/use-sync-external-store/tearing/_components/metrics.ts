// tearing 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type Variant = "bad" | "good";

export const METRIC = {
  torn: {
    name: "찢어진 커밋 (20회 중)",
    description:
      "한 번의 커밋에서 칸들이 서로 다른 값을 보여 준 시도의 수. 시도마다 칸 40개를 트랜지션으로 렌더하고, 렌더 중 10ms마다 스토어를 1씩 올린다. 커밋 직후 layout effect에서 DOM에 그려진 값이 2종류 이상이면 찢어진 커밋이다.",
  },
  maxDistinct: {
    name: "한 커밋 안 서로 다른 값 (최대)",
    description: "20회의 시도 중, 한 화면에 동시에 그려진 서로 다른 값 개수의 최댓값. 1이면 모든 칸이 같은 값이다.",
  },
  commitTime: {
    name: "커밋까지 시간",
    description: "트랜지션 시작부터 커밋 직후(layout effect)까지 걸린 시간의 중앙값. 렌더 비용과 일관성 때문에 다시 렌더한 비용을 모두 포함한다.",
  },
  longTask: {
    name: "최장 Long Task",
    description:
      "한 시도 동안 관찰된 가장 긴 Long Task(50ms를 넘긴 메인 스레드 작업)의 중앙값. 길수록 그 시간 동안 입력과 화면 갱신이 멈춘다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, CPU 4배 감속, 새 context 5회 반복 후 중앙값):
 * 1. /topics/use-sync-external-store/tearing 을 연다.
 * 2. 변형마다 data-action="run-many-<variant>" 로 20회 시도를 실행하고, 끝날 때까지 기다린다.
 *    (시도마다: 칸 40개를 startTransition으로 렌더, 칸당 4ms 점유, 렌더 중 10ms마다 스토어 +1)
 * 3. data-stat="torn-<variant>", "maxDistinct-<variant>", "commitTime-<variant>", "longTask-<variant>" 값을 읽는다.
 * 4. 5회 반복의 중앙값을 쓴다.
 */
export const MEASURED: Record<Variant, { torn: string; maxDistinct: string; commitTime: string; longTask: string }> = {
  bad: { torn: "20/20회", maxDistinct: "10개", commitTime: "168ms", longTask: "0ms" },
  good: { torn: "0/20회", maxDistinct: "1개", commitTime: "335ms", longTask: "167ms" },
};

export const CHANGE = {
  torn: "-100%",
  maxDistinct: "-90%",
  commitTime: "+99% (악화)",
  longTask: "+167ms (악화)",
} as const;
