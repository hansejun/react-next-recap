// 시간·난수·로케일 글 전용 지표 정의와 측정값.
import type { Metric } from "@/components/post";
import { METRIC as SHARED } from "../../_components/metric-definitions";

export const METRIC = {
  wrongShown: {
    name: "내 시간대가 아닌 시각이 보인 시간",
    description:
      "작성 시각 글자가 이 브라우저의 로케일·시간대로 만든 값과 다른 채로 화면에 머문 시간. 인라인 스크립트가 실행된 시점부터 값이 맞아질 때까지(ms)를 잰다.",
  },
  serverBanner: {
    name: "서버 HTML에 배너가 있는가",
    description:
      "서버가 보낸 문서 HTML에 추천 배너가 들어 있었는지. 없으면 사용자는 fallback을 먼저 보고, 브라우저가 배너를 그리는 순간 레이아웃이 움직인다.",
  },
} as const;

export const MEASURE_ENV =
  "측정 환경: 프로덕션 빌드, 서버 TZ=UTC(en-US), 브라우저 Chromium(ko-KR, Asia/Seoul), CPU 4배 감속 + 네트워크 Fast 3G 수준(RTT 150ms, 1.6Mbps), 캐시 비활성화, 같은 페이지를 새 context로 5번 열어 중앙값.";

// 측정 시나리오: /demo/hydration/time-random/<variant>를 새 context(ko-KR, Asia/Seoul)로 5번 열고
// networkidle 후 1000ms 대기해 window.__hyd와 [data-stat=wrong]을 읽은 중앙값.
// bad = 개선 전, prop = good-prop(명시적 locale·timeZone), script = good-script(인라인 스크립트),
// browser = good-browser(use(browser()) + Suspense). random은 random-bad / random-good(서버 HTML 확인은 [data-stat=banner]).
export const MEASURED = {
  bad: { errors: "1건", discardedNodes: "10개", wrongMs: "799ms" },
  prop: { errors: "0건", discardedNodes: "0개", wrongMs: "0ms" },
  script: { errors: "0건", discardedNodes: "0개", wrongMs: "0ms" },
  browser: { errors: "0건", discardedNodes: "2개", wrongMs: "786ms" },
  // 난수: 불일치 오류는 두 쪽 모두 0건이고, 차이는 서버 HTML에 배너가 있느냐다 
  randomBad: { errors: "0건", serverBanner: "없음" },
  randomGood: { errors: "0건", serverBanner: "있음" },
  change: {
    errors: "-100%",
    discardedNodes: "-100%",
    wrongMs: "-100%",
    randomErrors: "변화 없음",
    randomServerBanner: "없음 → 있음",
  },
} as const;

/** 성과 표: 개선 전(bad) -> prop + 명시적 timeZone */
export const mainMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: MEASURED.bad.errors, after: MEASURED.prop.errors, change: MEASURED.change.errors },
  { ...SHARED.discardedNodes, before: MEASURED.bad.discardedNodes, after: MEASURED.prop.discardedNodes, change: MEASURED.change.discardedNodes },
  { ...METRIC.wrongShown, before: MEASURED.bad.wrongMs, after: MEASURED.prop.wrongMs, change: MEASURED.change.wrongMs },
];

/** 난수 사례: 클라이언트에서 뽑기(fallback만 서버 HTML) -> 서버에서 한 번 뽑기 */
export const randomMetrics: Metric[] = [
  { ...SHARED.hydrationErrors, before: MEASURED.randomBad.errors, after: MEASURED.randomGood.errors, change: MEASURED.change.randomErrors },
  { ...METRIC.serverBanner, before: MEASURED.randomBad.serverBanner, after: MEASURED.randomGood.serverBanner, change: MEASURED.change.randomServerBanner },
];
