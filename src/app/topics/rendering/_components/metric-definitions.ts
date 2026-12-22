// 렌더링 방식 주제에서 사용하는 지표 정의와 측정 결과 (실시간 패널, 도식, 성과 표가 함께 사용)

export const METRIC = {
  htmlStart: {
    name: "HTML 본문 도착",
    description:
      "HTML 본문의 첫 조각이 도착해 브라우저가 처리하기 시작한 시각(본문 맨 앞의 인라인 스크립트가 실행된 시각). 응답 헤더만 먼저 온 경우는 세지 않습니다.",
  },
  fcp: {
    name: "첫 화면 표시 (FCP)",
    description:
      "First Contentful Paint. 글자나 이미지 같은 콘텐츠가 처음으로 화면에 그려진 시각. 스켈레톤도 포함됩니다. 이 시각 전까지 사용자는 빈 화면을 봅니다.",
  },
  price: {
    name: "가격 표시",
    description: "가격·재고 영역(조회에 300ms 걸리는 데이터)이 DOM에 들어온 시각.",
  },
  reviews: {
    name: "콘텐츠 완성 (리뷰 표시)",
    description: "가장 느린 데이터인 리뷰(조회에 1,500ms)가 DOM에 들어온 시각. 이때 페이지의 모든 내용이 채워집니다.",
  },
  lcp: {
    name: "LCP",
    description:
      "Largest Contentful Paint. 화면에서 가장 큰 콘텐츠가 그려진 시각. Core Web Vitals 지표이며 2.5초 이하면 '좋음'입니다.",
  },
  interactive: {
    name: "상호작용 가능",
    description:
      "'장바구니 담기' 버튼이 하이드레이션되어 클릭에 반응하기 시작한 시각(버튼 컴포넌트의 마운트 effect가 실행된 시각).",
  },
  htmlBytes: {
    name: "HTML 전송 크기",
    description: "HTML 문서의 네트워크 전송 크기(압축 후). 서버에서 그린 내용이 많을수록, 스트리밍 조각이 많을수록 커집니다.",
  },
  dataAge: {
    name: "데이터 나이 (중앙값)",
    description:
      "응답에 담긴 가격 데이터가 만들어진 뒤 사용자에게 도착할 때까지 지난 시간. 60초 동안 2초 간격으로 30번 요청한 중앙값입니다.",
  },
  onDemandAge: {
    name: "수정 직후 데이터 나이",
    description: "데이터를 수정했다고 가정하고 곧바로 페이지를 다시 받았을 때 화면에 표시된 데이터의 나이.",
  },
} as const;

export type VariantKey = "csr" | "csrShell" | "ssrBlocking" | "ssrStreaming" | "ssg" | "isr" | "ppr";

export const VARIANT: Record<VariantKey, { path: string; label: string }> = {
  csr: { path: "csr", label: "CSR" },
  csrShell: { path: "csr-shell", label: "CSR + 프리렌더 셸" },
  ssrBlocking: { path: "ssr-blocking", label: "SSR (blocking)" },
  ssrStreaming: { path: "ssr-streaming", label: "스트리밍 SSR" },
  ssg: { path: "ssg", label: "SSG" },
  isr: { path: "isr", label: "ISR" },
  ppr: { path: "ppr", label: "부분 프리렌더링" },
};

// Playwright로 측정한 결과 (5회 측정의 중앙값, 단위 ms / byte)
// 환경: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start)
// 조건: 네트워크 Slow 4G 수준(다운로드 1.6Mbps, 업로드 750kbps, 지연 150ms) · CPU 4배 감속 · 브라우저 캐시 없음
// 데이터: 가격 조회 300ms, 리뷰 조회 1,500ms
export const MEASUREMENT_ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 네트워크 1.6Mbps·지연 150ms(Slow 4G 수준) · CPU 4배 감속 · 브라우저 캐시 없음 · 가격 조회 300ms, 리뷰 조회 1,500ms · 5회 측정 중앙값";

export const RAW: Record<
  VariantKey,
  { htmlStart: number; fcp: number; price: number; reviews: number; lcp: number; interactive: number; htmlBytes: number }
> = {
  csr: { htmlStart: 554, fcp: 1616, price: 1934, reviews: 3114, lcp: 3132, interactive: 1943, htmlBytes: 3469 },
  csrShell: { htmlStart: 554, fcp: 684, price: 1743, reviews: 2921, lcp: 2944, interactive: 1752, htmlBytes: 3705 },
  ssrBlocking: { htmlStart: 1521, fcp: 1560, price: 1522, reviews: 1557, lcp: 1568, interactive: 2449, htmlBytes: 5736 },
  ssrStreaming: { htmlStart: 518, fcp: 656, price: 618, reviews: 1510, lcp: 1528, interactive: 1401, htmlBytes: 9545 },
  ssg: { htmlStart: 553, fcp: 692, price: 554, reviews: 554, lcp: 692, interactive: 1395, htmlBytes: 4323 },
  isr: { htmlStart: 553, fcp: 696, price: 555, reviews: 555, lcp: 696, interactive: 1415, htmlBytes: 4434 },
  ppr: { htmlStart: 524, fcp: 668, price: 625, reviews: 526, lcp: 668, interactive: 1408, htmlBytes: 9383 },
};

/** JS 전송 크기는 일곱 방식이 거의 같다 (142~145KB) */
export const JS_BYTES = "약 143KB";

// 데이터 신선도: 빌드 약 3분 뒤부터 60초 동안 2초 간격으로 30번 요청
export const FRESHNESS = {
  ssg: "203초 (빌드 후 계속 증가)",
  isr: "7.4초",
  ssrStreaming: "0초",
  ppr: "0초",
  /** ISR에서 한동안 요청이 없다가 온 첫 요청이 받은 데이터의 나이 */
  isrIdleFirst: "46.8초",
  /** ISR에서 온디맨드 재검증(updateTag) 전후에 화면에 표시된 데이터 나이 */
  onDemandBefore: "20초",
  onDemandAfter: "2초",
} as const;

export const ms = (value: number) => `${value.toLocaleString("ko-KR")}ms`;
export const bytes = (value: number) => `${(value / 1024).toFixed(1)}KB`;
/** 변화율 표기 (예: -58%). 1% 미만의 차이는 "-"로 둔다 */
export function change(before: number, after: number) {
  const percent = Math.round(((after - before) / before) * 100);
  if (percent === 0) return "-";
  return `${percent > 0 ? "+" : ""}${percent}%`;
}

type TimingKey = keyof (typeof RAW)[VariantKey];

/** 두 방식의 측정값을 MetricTable용으로 만든다 */
export function compareMetrics(before: VariantKey, after: VariantKey, keys: TimingKey[]) {
  return keys.map((key) => {
    const format = key === "htmlBytes" ? bytes : ms;
    return {
      ...METRIC[key],
      before: format(RAW[before][key]),
      after: format(RAW[after][key]),
      change: change(RAW[before][key], RAW[after][key]),
    };
  });
}
