// localStorage 동기화 글의 데모 패널이 쓰는 이름과 설명

export type Variant = "bad" | "good";

export const VARIANT_LABEL: Record<Variant, string> = {
  bad: "useState 사본",
  good: "useSyncExternalStore",
};

export const METRIC = {
  hydrationErrors: {
    name: "하이드레이션 오류",
    description:
      "저장된 값이 있는 상태에서 페이지를 열었을 때 React가 보고한 하이드레이션 불일치 오류의 수. 프로덕션에서는 'Minified React error #418'처럼 번호로 온다.",
  },
} as const;
