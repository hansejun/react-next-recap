// 지표 이름·설명을 한 곳에 정의한다. 실시간 패널과 성과 표가 같은 설명을 쓴다.

export const METRIC = {
  propCount: {
    name: "카드의 설정 props 수",
    description: "children을 제외하고 카드 컴포넌트가 받는 공개 props의 개수. 예제 코드(card-bad.tsx, card-good.tsx)에서 직접 센 값이다.",
  },
  headerSlot: {
    name: "감쌌을 때 헤더 슬롯 렌더",
    description: "헤더 컴포넌트를 memo로 감싼 상태에서, 카드의 헤더 자리([data-slot=header])에 헤더가 렌더된 개수. 1이면 정상, 0이면 슬롯이 사라진 것.",
  },
  buttonElements: {
    name: "링크 버튼 하나의 DOM 요소 수",
    description: "버튼 모양의 링크 하나를 그리기 위해 만들어진 요소 수([data-btn] 요소와 그 후손의 합). 버튼 안에 a를 넣으면 2, asChild를 쓰면 1.",
  },
} as const;

// 측정 시나리오 (프로덕션 빌드, Playwright, 새 context로 5회 반복 후 중앙값)
// - propCount: 예제 코드에서 센 값. 설정 props형 카드(BadSettingsCard) 8개(showHeader, headerTitle, headerIcon, headerAction, showFooter, footerAlign, footerText, footerAction)
//   vs 슬롯형 카드(SlotCard) 3개(header, actions, footer). 둘 다 children 제외.
// - headerSlot: 페이지를 연다 -> "헤더를 memo로 감싸기"(data-action="wrap-header")를 켠다 -> 300ms 대기
//   -> [data-variant="bad-type"] [data-slot="header"] 개수(bad)와 [data-variant="good-slot"] [data-slot="header"] 개수(good)를 센다.
// - buttonElements: 페이지를 연다(조작 없음) -> [data-variant="button-bad"] [data-btn], [data-variant="button-bad"] [data-btn] * 개수(bad),
//   [data-variant="button-good"]에 대해 같은 방식으로 센 개수(good).
export const MEASURED = {
  propCount: { bad: "8개", good: "3개", change: "-63%" },
  headerSlot: { bad: "렌더 안 됨", good: "렌더됨", change: "-" },
  buttonElements: { bad: "2개", good: "1개", change: "-50%" },
};
