// 트랜지션 한계 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type InputVariant = "storeTransition" | "stateTransition" | "storeDeferred";
export type TabVariant = InputVariant;

export const VARIANT_LABEL: Record<InputVariant, string> = {
  storeTransition: "스토어 + startTransition",
  stateTransition: "React state + startTransition",
  storeDeferred: "스토어 + useDeferredValue",
};

export const METRIC = {
  inputDelay: {
    name: "입력 반영 시간",
    description:
      "키 입력 이벤트가 발생한 시각(event.timeStamp)부터 입력란이 새 글자로 커밋될 때까지 걸린 시간. 이 시간 동안 입력란은 이전 글자 그대로 멈춰 있다. 10글자 입력의 중앙값이다. 브라우저의 페인트 시간은 포함하지 않는다.",
  },
  listDelay: {
    name: "결과 목록 반영 시간",
    description:
      "키 입력 이벤트가 발생한 시각부터 결과 목록이 새 검색어로 커밋될 때까지 걸린 시간. 트랜지션이나 지연된 값은 입력을 먼저 반영하고 목록을 나중에 그리므로 이 값이 입력 반영 시간보다 길어질 수 있다.",
  },
  longTask: {
    name: "최장 Long Task",
    description:
      "글자 하나를 입력한 뒤 메인 스레드를 50ms 넘게 붙잡은 작업 중 가장 긴 것(PerformanceObserver의 longtask). 이 시간 동안에는 클릭, 입력, 스크롤이 처리되지 못한다. 10글자 입력의 중앙값이다.",
  },
  fallbacks: {
    name: "fallback 재노출 횟수",
    description:
      "이미 보이던 탭 내용이 탭을 바꾸는 순간 Suspense fallback으로 교체된 횟수. 0이면 이전 화면이 유지된 채 새 화면을 기다렸다는 뜻이다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, CPU 4배 감속, 새 context 5회 반복 후 중앙값):
 * 1. /topics/use-sync-external-store/transition-limit 을 연다.
 * 2. input: 변형마다 입력란(data-action="input-<variant>")에 한 글자씩 10글자를 누르고, 글자마다 600ms 기다린 뒤
 *    data-stat="inputDelay-<variant>", "listDelay-<variant>", "longTask-<variant>" 값을 읽는다.
 *    10글자 값의 중앙값을 구하고, 5회 반복한 중앙값의 중앙값을 쓴다.
 * 3. tab: 변형마다 "도구" 탭(data-action="tab-<variant>-tools")을 한 번 누르고 1.5초 기다린 뒤
 *    data-stat="fallbacks-<variant>" 값을 읽는다. 5회 중앙값.
 */
export const MEASURED = {
  input: {
    storeTransition: { inputDelay: "155.9ms", listDelay: "155.9ms", longTask: "156.0ms" },
    stateTransition: { inputDelay: "0.8ms", listDelay: "162.0ms", longTask: "155.0ms" },
    storeDeferred: { inputDelay: "0.9ms", listDelay: "161.6ms", longTask: "155.0ms" },
  },
  tab: {
    storeTransition: { fallbacks: "1회" },
    stateTransition: { fallbacks: "0회" },
    storeDeferred: { fallbacks: "0회" },
  },
  change: {
    inputDelay: { state: "-99%", deferred: "-99%" },
    listDelay: { state: "+4%", deferred: "+4%" },
    longTask: { state: "-1%", deferred: "-1%" },
    fallbacks: { state: "-100%", deferred: "-100%" },
  },
} as const;
