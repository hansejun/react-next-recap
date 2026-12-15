// localStorage 동기화 글에서 쓰는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type Variant = "bad" | "good";

export const VARIANT_LABEL: Record<Variant, string> = {
  bad: "useState 사본",
  good: "useSyncExternalStore",
};

export const METRIC = {
  sameTab: {
    name: "같은 탭 다른 컴포넌트 반영",
    description:
      "위젯 A에서 '즐겨찾기 추가'를 누른 시각부터 같은 키를 읽는 위젯 B의 숫자가 바뀐 시각까지의 시간. 1초 안에 바뀌지 않으면 '반영 안 됨'이다.",
  },
  crossTab: {
    name: "다른 탭 반영",
    description:
      "한 탭에서 버튼을 누른 시각부터 같은 사이트를 연 다른 탭의 숫자가 바뀐 시각까지의 시간. 두 탭은 같은 브라우저 context의 페이지다. 1초 안에 바뀌지 않으면 '반영 안 됨'이다.",
  },
  hydrationErrors: {
    name: "하이드레이션 오류",
    description:
      "저장된 값이 있는 상태에서 페이지를 열었을 때 React가 보고한 하이드레이션 불일치 오류의 수. 프로덕션에서는 'Minified React error #418'처럼 번호로 온다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값, CPU 4배 감속 없음):
 * 1. 같은 context에서 두 페이지(두 탭)로 /demo/use-sync-external-store/storage-sync/<bad|good> 을 연다.
 * 2. 첫 탭에서 data-action="add"를 누르기 직전 Date.now()를 기록한다. 첫 탭의 data-stat="count"(위젯 B)와
 *    둘째 탭의 data-stat="count"가 0에서 1로 바뀌는 시각을 MutationObserver로 기록해 차이를 구한다(최대 1초 대기).
 * 3. 저장된 항목 3개(localStorage에 JSON 배열)를 미리 넣어 두고 새 페이지를 열어, 로드 후 1초 동안 모인
 *    하이드레이션 오류 수를 센다.
 */
export const MEASURED: Record<Variant, { sameTab: string; crossTab: string; hydrationErrors: string }> = {
  bad: { sameTab: "반영 안 됨", crossTab: "반영 안 됨", hydrationErrors: "1건" },
  good: { sameTab: "4ms", crossTab: "4ms", hydrationErrors: "0건" },
};

/** 개선 정도 */
export const CHANGE: Record<keyof (typeof MEASURED)["bad"], string> = {
  sameTab: "반영됨",
  crossTab: "반영됨",
  hydrationErrors: "-1건",
};
