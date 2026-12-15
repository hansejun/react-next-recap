// 이 글 전용 지표 정의와 측정값.

export const METRIC = {
  reshaped: {
    name: "구조가 달라진 요소",
    description:
      "서버 HTML이 파싱된 직후(하이드레이션 전) 실제 부모가 JSX에서 의도한 부모와 다른 요소 수. 브라우저 파서가 닫거나 옮기거나 끼워 넣은 흔적이다.",
  },
} as const;

// 측정 시나리오: 프로덕션 빌드(pnpm build && pnpm exec next start -p 3456, 서버 TZ=UTC),
// Playwright Chromium 새 context(ko-KR)로 각 데모 페이지를 5번 열고 networkidle 후 1초 대기한 중앙값.
// 하이드레이션 오류는 window.__hyd.errors.length, 버려진 서버 요소는 window.__hyd.discardedNodes,
// 구조가 달라진 요소는 하이드레이션 전에 인라인 스크립트가 window.__reshaped에 기록한 값이다(하이드레이션 뒤 data-stat으로 표시).
// 스크립트: scratchpad/measure/hydration-invalid-nesting.mjs
export const MEASURED = {
  // /demo/hydration/invalid-nesting/bad vs good (카드: a 안의 a, p 안의 div)
  // reshaped 2 = 배지 div(부모가 p에서 바뀜)와 판매자 a(부모가 카드 a에서 바뀜)
  card: {
    before: { hydrationErrors: "1건", discardedNodes: "12개", reshaped: "2개" },
    after: { hydrationErrors: "0건", discardedNodes: "0개", reshaped: "0개" },
    change: { hydrationErrors: "-1건", discardedNodes: "-12개", reshaped: "-2개" },
  },
  // /demo/hydration/invalid-nesting/table-bad vs table-good (tbody 생략, reshaped 2 = tr 두 줄)
  table: {
    before: { hydrationErrors: "1건", discardedNodes: "13개", reshaped: "2개" },
    after: { hydrationErrors: "0건", discardedNodes: "0개", reshaped: "0개" },
    change: { hydrationErrors: "-1건", discardedNodes: "-13개", reshaped: "-2개" },
  },
  // /demo/hydration/invalid-nesting/list-div (ul 안의 div: 파서가 고치지 않음)
  listDiv: { hydrationErrors: "0건", discardedNodes: "0개", reshaped: "0개" },
} as const;
