// Suspense 주제에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  // 01 코드 스플리팅
  jsBytes: {
    name: "초기 JS 전송 크기",
    description: "페이지를 열고 아무것도 누르지 않았을 때 내려받은 JS 파일의 전송 크기 합(압축 후).",
  },
  interactive: {
    name: "상호작용 가능",
    description: "페이지의 버튼이 하이드레이션되어 클릭에 반응하기 시작한 시각(버튼 컴포넌트의 마운트 effect가 실행된 시각).",
  },
  chartOpen: {
    name: "차트 표시까지",
    description: "'매출 차트 열기'를 누른 순간부터 차트가 화면에 들어오기까지 걸린 시간.",
  },
  fallbackShown: {
    name: "스켈레톤이 보인 시간",
    description:
      "차트 자리에 fallback(차트 불러오는 중...)이 DOM에 들어온 순간부터 차트로 바뀌기까지의 시간. fallback을 거치지 않았으면 '안 보임'.",
  },
  // 02 스트리밍 SSR과 하이드레이션
  htmlStart: {
    name: "HTML 본문 도착",
    description: "HTML 본문의 첫 조각이 도착해 브라우저가 처리하기 시작한 시각(본문 맨 앞의 인라인 스크립트가 실행된 시각). 스크립트는 앞에 있는 CSS를 다 받은 뒤 실행되므로, 네트워크에 도착한 시각보다 늦게 찍힐 수 있다.",
  },
  comments: {
    name: "댓글 표시",
    description: "조회에 800ms 걸리는 댓글 목록이 DOM에 들어온 시각.",
  },
  firstLike: {
    name: "첫 클릭 반응",
    description:
      "좋아요 버튼이 보이자마자 50ms마다 누를 때, 처음으로 클릭이 처리되어 숫자가 올라간 시각. 하이드레이션 전의 클릭은 처리되지 않는다.",
  },
  longTask: {
    name: "최장 Long Task",
    description:
      "메인 스레드를 50ms 넘게 붙잡은 작업(Long Task) 중 가장 긴 것. 이 시간 동안은 클릭·입력에 반응할 수 없다.",
  },
  commentsHydrated: {
    name: "댓글 하이드레이션 완료",
    description: "댓글 목록 전체가 하이드레이션되어 각 댓글의 버튼이 동작하기 시작한 시각.",
  },
  clickTask: {
    name: "클릭이 일으킨 최장 작업",
    description:
      "좋아요 버튼이 보이자마자 50ms마다 누를 때 생긴 가장 긴 Long Task. 하이드레이션 도중에 누르면 React는 그 버튼이 속한 덩어리를 쉬지 않고 끝낸다. 50ms 미만은 보고되지 않는다.",
  },
  lostWindow: {
    name: "클릭이 사라지는 구간",
    description:
      "댓글이 보인 순간부터 React가 클릭을 듣기 시작할 때까지의 시간. 이 사이에 '답글'을 누르면 기록되지 않고 사라진다.",
  },
  // 03 리소스 로딩
  mismatch: {
    name: "캡션과 사진이 어긋난 시간",
    description: "새 캡션은 화면에 나왔는데 사진은 아직 그려지지 않아, 사용자가 서로 맞지 않는 사진과 설명을 본 시간.",
  },
  photoShow: {
    name: "새 사진 표시까지",
    description: "'다음 사진'을 누른 순간부터 새 사진이 화면에 그려지기까지 걸린 시간.",
  },
  unstyled: {
    name: "스타일 없이 보인 시간",
    description: "위젯이 화면에 들어온 뒤 스타일시트가 적용되기 전까지, 스타일 없는 날것의 HTML로 보인 시간(FOUC).",
  },
  widgetOpen: {
    name: "위젯 표시까지",
    description: "'쿠폰 위젯 열기'를 누른 순간부터 스타일이 적용된 위젯이 보이기까지 걸린 시간.",
  },
  // 04 전환 중 화면 유지
  hidden: {
    name: "내용이 가려진 시간",
    description: "탭을 누른 뒤 이미 보이던 내용이 fallback('불러오는 중...')으로 바뀌어 아무 내용도 볼 수 없던 시간.",
  },
  heightChange: {
    name: "높이 변화",
    description: "탭 전환 한 번 동안 탭 영역의 높이가 바뀐 양의 합. 클수록 아래 내용이 위아래로 크게 출렁인다.",
  },
  tabShow: {
    name: "새 탭 표시까지",
    description: "탭을 누른 순간부터 새 탭의 내용이 화면에 들어오기까지 걸린 시간.",
  },
  // 05 서드파티 라이브러리 초기화
  initCalls: {
    name: "init 호출 횟수",
    description: "매장 찾기를 한 번 열었을 때 SDK의 init()이 실행된 횟수. 초기화는 비용이 크고, 여러 번 하면 과금·중복 이벤트로 이어지기도 한다.",
  },
  spinners: {
    name: "로딩 표시 개수",
    description: "준비되기 전까지 화면에 나타난 로딩 표시의 수. 여러 개가 따로 나타났다 사라지면 화면이 조각조각 채워진다.",
  },
  sdkReady: {
    name: "지도 표시까지",
    description: "'매장 찾기 열기'를 누른 순간부터 SDK로 지도를 그리기까지 걸린 시간 (SDK 내려받기 500ms + init 400ms).",
  },
} as const;

// ---------------------------------------------------------------------------
// Playwright로 측정한 결과 (모두 5회 측정의 중앙값)
// 공통: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start)

/** 06.1, 06.2: 페이지를 새로 여는 데모. rendering 주제와 같은 느린 환경에서 잰다. */
export const PAGE_LOAD_ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 네트워크 1.6Mbps·지연 150ms(Slow 4G 수준) · CPU 4배 감속 · 브라우저 캐시 없음 · 5회 측정 중앙값";

/** 06.3~06.5: 글 안에서 조작하는 데모. 지연은 서버·데모가 직접 만든다. */
export const INLINE_ENV = "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 네트워크·CPU 제한 없음 · 5회 측정 중앙값";

export const MEASURED = {
  // 06.1 코드 스플리팅: 페이지를 열고 1.5초 뒤 '매출 차트 열기' 클릭. 미리 받기는 버튼에 1.5초 마우스를 올린 뒤 클릭.
  split: {
    static: { jsBytes: "255.8KB", interactive: "1,956ms", chartOpen: "6ms" },
    lazy: { jsBytes: "139.2KB", interactive: "1,435ms", chartOpen: "777ms" },
    /** 미리 받기만 하고 트랜지션 없이 열었을 때 (fallback 공개 묶음 300ms) */
    preloadOnly: { chartOpen: "306ms" },
    /** 미리 받지 않고 트랜지션만 썼을 때: 클릭 약 12ms 뒤 스켈레톤이 나타나 774ms 동안 보였다(5회 모두) */
    transitionOnly: { chartOpen: "786ms", fallbackShown: "774ms" },
    preload: { jsBytes: "139.2KB", interactive: "1,436ms", chartOpen: "39ms" },
  },
  // 06.2 스트리밍 SSR과 하이드레이션: 댓글 200개(렌더 1.5ms씩), 댓글 조회 800ms.
  // 첫 클릭 반응과 클릭이 일으킨 최장 작업은 좋아요 버튼이 보이자마자 50ms마다 클릭. 나머지는 아무것도 누르지 않고 측정.
  hydration: {
    blocking: {
      htmlStart: "1,117ms",
      comments: "1,117ms",
      interactive: "2,407ms",
      firstLike: "2,406ms",
      clickTask: "361ms",
      commentsHydrated: "2,407ms",
      lostWindow: "922ms",
    },
    streaming: {
      htmlStart: "603ms",
      comments: "1,169ms",
      interactive: "1,466ms",
      firstLike: "1,471ms",
      clickTask: "50ms 미만",
      commentsHydrated: "1,806ms",
      lostWindow: "269ms",
    },
    /** 댓글을 하이드레이션하는 도중 '답글'을 1회 눌렀을 때 (스트리밍) */
    replyDuring: { clickedAt: "1,490ms", handledAt: "1,837ms", task: "343ms" },
  },
  // 06.3 리소스 로딩: 사진 700ms, CSS 600ms 지연. 사진은 첫 사진이 보인 뒤 '다음 사진' 1회.
  photo: {
    plain: { mismatch: "712ms", photoShow: "713ms" },
    suspense: { mismatch: "0ms", photoShow: "744ms" },
    preload: { mismatch: "0ms", photoShow: "33ms" },
  },
  coupon: {
    plain: { unstyled: "611ms", widgetOpen: "613ms" },
    precedence: { unstyled: "1ms", widgetOpen: "608ms" },
  },
  // 06.4 전환 중 화면 유지: 탭 데이터 700ms 지연. '원두' → '도구' 1회.
  tab: {
    plain: { hidden: "702ms", heightChange: "248px", tabShow: "707ms" },
    transition: { hidden: "0ms", heightChange: "0px", tabShow: "736ms" },
  },
  // 06.5 서드파티 SDK: 내려받기 500ms + init 400ms. 지도와 주소 검색 두 컴포넌트가 SDK를 쓴다.
  // 미리 초기화는 버튼에 마우스를 올리고 300ms 뒤 클릭.
  sdk: {
    effect: { initCalls: "2회", spinners: "2개", sdkReady: "915ms" },
    suspense: { initCalls: "1회", spinners: "1개", sdkReady: "914ms" },
    preload: { initCalls: "1회", spinners: "1개", sdkReady: "592ms" },
  },
} as const;

/**
 * 06.2 워터폴 도식용 시각(ms). MEASURED.hydration과 같은 세션에서 아무것도 누르지 않고 잰 5회 중앙값.
 * hydrateStart는 React가 document에 click 리스너를 등록한 시각이다.
 */
export const HYDRATION_TRACE = {
  blocking: {
    firstPaint: 1156,
    commentsHtml: { from: 1110, to: 1134 },
    js: { from: 1111, to: 2003 },
    hydrateStart: 2039,
    interactive: 2407,
    commentsHydrated: 2407,
  },
  streaming: {
    firstPaint: 736,
    headHtml: { from: 166, to: 188 },
    commentsHtml: { from: 1126, to: 1163 },
    js: { from: 167, to: 1402 },
    hydrateStart: 1438,
    interactive: 1466,
    commentsHydrated: 1806,
  },
} as const;
