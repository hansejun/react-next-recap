// 09.2 브라우저에만 있는 값: 글 전용 지표 정의와 측정값

export const METRIC = {
  flash: {
    name: "테마 깜빡임 시간",
    description:
      "첫 페인트 이후에도 저장된 테마와 다른 화면(기본 테마, 또는 대체 화면)이 보인 시간. 첫 페인트(first-contentful-paint) 시각부터 카드의 data-theme이 저장된 값과 같아진 시각까지를 잰다. 0ms면 처음 보이는 화면부터 맞았다는 뜻이다.",
  },
  commits: {
    name: "카드 커밋 수",
    description:
      "테마 카드 컴포넌트가 화면에 반영(커밋)된 횟수. 하이드레이션 한 번 뒤에 상태 갱신이나 복구 렌더가 붙으면 늘어난다.",
  },
} as const;

// 측정 시나리오: 프로덕션 빌드(pnpm build && next start), Playwright Chromium.
// 매 측정마다 새 context를 만들어 addInitScript로 localStorage "demo-theme"을 "dark"로 미리 넣고
// (서버는 항상 "light"로 렌더하므로 값이 갈라진다), 네트워크 1.6Mbps·지연 150ms, CPU 4배 감속, 캐시 없음에서
// /demo/hydration/browser-only/<variant>를 연다. networkidle 후 1000ms 기다려 window.__hyd,
// [data-stat="flash"], [data-stat="commits"]를 읽고 5회 중앙값을 쓴다.
// viewport 데모는 viewport 800x900(서버는 1024px, 온라인으로 그린다)에서 오류와 버려진 요소만 읽는다.
// 측정 스크립트: scratchpad/measure/hydration-browser-only.mjs
export const MEASURED = {
  bad: { hydrationErrors: "1건", discardedNodes: "16개", flash: "679ms", commits: "1회" },
  effect: { hydrationErrors: "0건", discardedNodes: "0개", flash: "664ms", commits: "2회" },
  good: { hydrationErrors: "0건", discardedNodes: "0개", flash: "0ms", commits: "1회" },
  suspense: { hydrationErrors: "0건", discardedNodes: "2개", flash: "666ms", commits: "1회" },
  viewportBad: { hydrationErrors: "1건", discardedNodes: "10개" },
  viewportGood: { hydrationErrors: "0건", discardedNodes: "0개" },
} as const;

/** 개선 전(bad) → 개선 후(good) 변화율 */
export const CHANGE = {
  hydrationErrors: "-100%",
  discardedNodes: "-100%",
  flash: "-100%",
  commits: "변화 없음",
} as const;

export const MEASURE_ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 네트워크 1.6Mbps·지연 150ms(Slow 4G 수준) · CPU 4배 감속 · 브라우저 캐시 없음 · localStorage에 다크 테마 저장 · 5회 측정 중앙값";
