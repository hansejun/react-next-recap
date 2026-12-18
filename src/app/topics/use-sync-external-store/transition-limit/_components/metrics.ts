// 트랜지션 한계 글에서 사용하는 지표 정의 (데모 패널과 비교 표가 함께 사용)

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
