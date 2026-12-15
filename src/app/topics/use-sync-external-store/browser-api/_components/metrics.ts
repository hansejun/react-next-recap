// 브라우저 API 구독 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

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
  mountRenders: {
    name: "마운트 렌더 횟수",
    description:
      "값이 바뀌지 않는 마운트 시나리오에서 소비자 5개의 함수 본문이 실행된 총 횟수. 소비자당 1회가 최소다.",
  },
  wrongCommits: {
    name: "잘못된 값이 커밋된 횟수",
    description:
      "커밋된 화면의 값이 그 순간 브라우저 API의 실제 값과 달랐던 횟수(소비자 5개 합계). 사용자는 이 화면을 잠깐이라도 볼 수 있다.",
  },
  missed: {
    name: "놓친 변경 수",
    description:
      "렌더와 구독 사이에 값이 바뀌는 시나리오가 끝난 뒤, 화면의 값이 실제 값과 다른 소비자 수. 이벤트를 영영 받지 못해 화면이 계속 틀린 상태다.",
  },
  listeners: {
    name: "브라우저 API 리스너 수",
    description:
      "소비자 5개가 마운트된 뒤 브라우저 API(여기서는 가짜 MediaQueryList)에 등록되어 있는 change 리스너 개수.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값):
 * 1. /topics/use-sync-external-store/browser-api 를 열고 시뮬레이터에서 "마운트" 버튼(data-action="mount")을 누른다.
 *    (실제 값은 true, 마운트 후 값 변경 없음) 400ms 뒤 data-stat 의 mountRenders-<variant>,
 *    wrongCommits-<variant>, listeners-<variant> 를 읽는다.
 * 2. "마운트 직후 변경" 버튼(data-action="race")을 누른다. (렌더 시 값 false, 같은 커밋의 layout 단계에서 true로 변경)
 *    400ms 뒤 missed-<variant> 를 읽는다.
 * 소비자는 변형마다 5개다.
 */
export const MEASURED: Record<
  Variant,
  { mountRenders: string; wrongCommits: string; missed: string; listeners: string }
> = {
  effectSync: { mountRenders: "10회", wrongCommits: "5회", missed: "0개", listeners: "5개" },
  lazyInit: { mountRenders: "5회", wrongCommits: "0회", missed: "5개", listeners: "5개" },
  store: { mountRenders: "5회", wrongCommits: "0회", missed: "0개", listeners: "1개" },
};
