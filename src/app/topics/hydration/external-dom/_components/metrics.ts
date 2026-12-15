// 09.4 external-dom 글 전용 지표 정의와 측정값.

export const METRIC = {
  widgetSurvived: {
    name: "서드파티 요소 생존",
    description:
      "외부 스크립트가 삽입한 요소가 하이드레이션이 끝난 뒤에도 화면에 남아 있는지. '사라짐'이면 React가 서버 HTML을 버리고 다시 그리면서 함께 지웠다는 뜻이다.",
  },
  lostClicks: {
    name: "화면에 반영되지 않은 클릭",
    description:
      "버튼을 눌러 state는 바뀌었는데 화면의 숫자는 그대로인 횟수. 번역 확장이 React가 가진 텍스트 노드를 DOM에서 빼 버리면 React는 이미 떨어져 나간 노드를 갱신한다.",
  },
  extensionAttrs: {
    name: "확장이 단 속성·요소 생존",
    description: "확장이 html·body에 단 속성과 body 끝에 붙인 요소가 하이드레이션 뒤에도 남아 있는지.",
  },
} as const;

// 측정 시나리오 (프로덕션 빌드, next start -p 3456, Playwright Chromium, 서버 TZ=UTC)
// - 각 variant 페이지를 새 context로 5번 열고 networkidle 후 1000ms 대기, 중앙값을 쓴다.
// - inject / isolated: 하이드레이션 오류(window.__hyd.errors), 버려진 서버 요소(discardedNodes), 서드파티 요소 생존([data-stat=widget]).
// - translate / translate-no: 같은 두 지표. 번역 확장이 하이드레이션 전에 글자를 바꾸고 <font>로 감싼다.
// - body-prepend / body-attrs: 같은 두 지표와 속성·요소 생존([data-stat=body]). 확장은 파싱 완료 시점에 실행된다.
// - translate-after / translate-safe: 하이드레이션 후 "번역 확장 실행"을 누르고 "+1"을 5번 누른 뒤
//   [data-stat=lost] 값(state - 화면 숫자).
export const MEASURED = {
  inject: { hydrationErrors: "1건", discardedNodes: "11개", widgetSurvived: "사라짐" },
  isolated: { hydrationErrors: "0건", discardedNodes: "0개", widgetSurvived: "남아 있음" },
  translate: { hydrationErrors: "1건", discardedNodes: "20개" },
  translateNo: { hydrationErrors: "0건", discardedNodes: "0개" },
  bodyPrepend: { hydrationErrors: "1건", discardedNodes: "12개", extensionAttrs: "사라짐" },
  bodyAttrs: { hydrationErrors: "0건", discardedNodes: "0개", extensionAttrs: "남아 있음" },
  translateAfter: { lostClicks: "5회" },
  translateSafe: { lostClicks: "0회" },
  change: {
    injectHydrationErrors: "-1건",
    injectDiscardedNodes: "-11개",
    injectWidgetSurvived: "사라짐 → 남아 있음",
    translateHydrationErrors: "-1건",
    translateDiscardedNodes: "-20개",
    lostClicks: "-5회",
    bodyHydrationErrors: "-1건",
    bodyDiscardedNodes: "-12개",
    bodyExtensionAttrs: "사라짐 → 남아 있음",
  },
} as const;
