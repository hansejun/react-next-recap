// 스냅샷 함정 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type Variant = "bad" | "good";

export const METRIC = {
  renders: {
    name: "렌더 횟수 (함정 1)",
    description:
      "'실행'을 누른 뒤 컴포넌트 함수가 실행된 횟수. 나쁜 쪽은 React의 중첩 업데이트 한도(NESTED_UPDATE_LIMIT = 50)에 걸려 Maximum update depth exceeded 에러가 나고 에러 경계가 작동할 때까지 센다.",
  },
  subscribeCalls: {
    name: "subscribe 호출 수 (함정 2)",
    description:
      "부모를 20번 다시 렌더하는 동안 subscribe 함수가 실제로 호출된 횟수(마운트 때의 첫 구독 포함). 호출될 때마다 이전 구독이 해제되고 새로 구독된다.",
  },
  shownItems: {
    name: "화면에 반영된 항목 수 (함정 3)",
    description: "'추가'를 10번 누른 뒤 목록 컴포넌트가 실제로 그린 항목 개수. 스토어에는 10개가 들어 있다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값):
 * 1. /topics/use-sync-external-store/snapshot-pitfalls 를 연다.
 * 2. 함정 1: data-action="run-bad" 클릭 후 에러 경계가 뜰 때까지 기다리고 data-stat="renders-bad"를 읽는다.
 *    data-action="run-good" 클릭 후 data-stat="renders-good"를 읽는다.
 * 3. 함정 2: data-action="rerender-bad", "rerender-good"를 각각 20번 클릭하고 data-stat="subs-bad", "subs-good"를 읽는다.
 * 4. 함정 3: data-action="add-bad", "add-good"를 각각 10번 클릭하고 data-stat="shown-bad", "shown-good"를 읽는다.
 */
export const MEASURED: Record<Variant, { renders: string; subscribeCalls: string; shownItems: string }> = {
  bad: { renders: "54회", subscribeCalls: "21회", shownItems: "0개" },
  good: { renders: "1회", subscribeCalls: "1회", shownItems: "10개" },
};

/** 변화율 (측정 후 채운다) */
export const CHANGE = { renders: "-98%", subscribeCalls: "-95%", shownItems: "+10개" } as const;
