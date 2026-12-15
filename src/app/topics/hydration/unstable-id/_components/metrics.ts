// 09.5 전용 지표 정의와 측정값.

export const METRIC = {
  inputLookup: {
    name: "id로 못 찾은 입력",
    description:
      "하이드레이션 뒤, React가 렌더에 쓴 id(getElementById 인자)로 DOM에서 자기 입력 요소를 찾지 못한 필드 수 (필드 3개 기준). 포커스 이동·스크롤·테스트 선택자처럼 브라우저 코드가 id로 요소를 찾는 상황을 흉내 낸 값이다.",
  },
  ariaLookup: {
    name: "id로 못 찾은 aria 대상",
    description:
      "aria-describedby가 가리킬 도움말 요소를 React가 가진 id로 찾지 못한 수 (필드 3개 기준). aria-controls·aria-labelledby도 같은 방식으로 끊긴다.",
  },
  gradientLookup: {
    name: "id로 못 찾은 그라데이션",
    description: "SVG fill=\"url(#id)\"가 가리키는 <linearGradient>를 React가 가진 id로 찾지 못한 아이콘 수 (아이콘 2개 기준).",
  },
  labelLink: {
    name: "라벨 연결이 끊긴 입력",
    description:
      "label.control이 자기 입력과 다른 필드 수. 서버 HTML의 htmlFor와 id가 서로 맞으면 React가 속성을 고치지 않아도 0이다. 라벨 클릭은 DOM의 값으로 동작한다.",
  },
} as const;

// 측정 시나리오 (프로덕션 빌드, Playwright, Chromium, 서버 TZ=UTC, 캐시 비활성화):
// - 각 variant(/demo/hydration/unstable-id/bad, /good)를 새 context로 5번 연다.
// - 서버 카운터가 0이 아닌 상태를 만들기 위해 bad는 측정 전에 한 번 먼저 요청해 둔다(서버 프로세스는 요청 사이에 카운터를 유지한다).
// - networkidle 후 1000ms 대기, window.__hyd(오류 수, 버려진 요소 수)와 data-stat 값("실패 / 전체"의 실패 수)을 읽어 5회 중앙값을 쓴다.
export const MEASURED = {
  hydrationErrors: { before: "0건", after: "0건", change: "변화 없음" },
  discardedNodes: { before: "0개", after: "0개", change: "변화 없음" },
  inputLookup: { before: "3 / 3", after: "0 / 3", change: "-3" },
  ariaLookup: { before: "3 / 3", after: "0 / 3", change: "-3" },
  gradientLookup: { before: "2 / 2", after: "0 / 2", change: "-2" },
  labelLink: { before: "0 / 3", after: "0 / 3", change: "변화 없음" },
} as const;
