// 메모이제이션 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type Variant = "none" | "badMemo" | "goodMemo" | "structure";

export const VARIANT_LABEL: Record<Variant, string> = {
  none: "메모 없음",
  badMemo: "memo + 인라인 props",
  goodMemo: "memo + 안정된 props",
  structure: "구조 개선 (state 내리기)",
};

export const METRIC = {
  rowRenders: {
    name: "글자당 행 렌더 횟수",
    description:
      "입력란에 한 글자를 입력했을 때 ProductRow 함수가 실행된 횟수(1,000행 중). 0이면 목록이 입력과 무관하게 그대로 유지됐다는 뜻이다.",
  },
  processTime: {
    name: "글자당 처리 시간",
    description:
      "키 입력 이벤트가 발생한 시각(event.timeStamp)부터 React가 렌더링하고 DOM에 반영(커밋)할 때까지 걸린 시간. 10글자 입력의 중앙값이다. 브라우저의 페인트 시간은 포함하지 않는다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값):
 * 1. /topics/patterns/memoization 을 연다.
 * 2. 변형마다 입력란(data-action="input-<variant>")에 한 글자씩 10글자를 누르고, 글자마다 350ms 기다린 뒤
 *    data-stat="rowRenders-<variant>", data-stat="processTime-<variant>" 값을 읽는다.
 * 3. 10글자 값의 중앙값을 구하고, 5회 반복한 중앙값의 중앙값을 쓴다.
 */
export const MEASURED: Record<Variant, { rowRenders: string; processTime: string }> = {
  none: { rowRenders: "1,000회", processTime: "67.7ms" },
  badMemo: { rowRenders: "1,000회", processTime: "65.6ms" },
  goodMemo: { rowRenders: "0회", processTime: "1.8ms" },
  structure: { rowRenders: "0회", processTime: "0.4ms" },
};
