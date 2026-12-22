// 브라우저 API 구독 글의 시뮬레이터가 보여 주는 값의 이름과 설명

export type Variant = "effectSync" | "lazyInit" | "store";

export const VARIANTS: Variant[] = ["effectSync", "lazyInit", "store"];

/** 소비자 컴포넌트 수 (같은 값을 구독하는 컴포넌트 개수) */
export const CONSUMERS = 5;

export const VARIANT_LABEL: Record<Variant, string> = {
  effectSync: "useState(false) + effect",
  lazyInit: "useState(읽기) + effect",
  store: "useSyncExternalStore",
};

export const METRIC = {
  wrongCommits: {
    name: "잘못된 값이 커밋된 횟수",
    description:
      "커밋된 화면의 값이 그 순간 브라우저 API의 실제 값과 달랐던 횟수(컴포넌트 5개 합계). 사용자는 이 화면을 잠깐이라도 볼 수 있습니다.",
  },
  missed: {
    name: "놓친 변경 수",
    description:
      "렌더와 구독 사이에 값이 바뀌는 시나리오가 끝난 뒤, 화면의 값이 실제 값과 다른 컴포넌트 수. 이벤트를 받지 못해 화면이 계속 틀린 상태입니다.",
  },
  listeners: {
    name: "브라우저 API 리스너 수",
    description:
      "컴포넌트 5개가 마운트된 뒤 브라우저 API(여기서는 가짜 MediaQueryList)에 등록되어 있는 change 리스너 개수.",
  },
} as const;
