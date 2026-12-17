// 렌더링 사이클 주제에서 쓰는 지표의 이름·설명. 실시간 패널과 성과 표가 같은 설명을 쓴다.

export const METRIC = {
  // 01 상태 변경
  scrollGap: {
    name: "맨 아래까지 남은 거리",
    description: "전송한 뒤 채팅 목록이 맨 아래에서 몇 px 떨어져 멈췄는지. 0px이면 방금 보낸 메시지가 온전히 보인다.",
  },
  // 공통
  nextPaint: {
    name: "클릭 → 다음 페인트",
    description:
      "클릭한 순간부터 그 결과가 담긴 첫 프레임이 그려지기까지 걸린 시간. INP가 재는 구간과 같다. requestAnimationFrame 직후의 태스크 시각으로 근사한다.",
  },
  longestTask: {
    name: "가장 긴 작업",
    description:
      "메인 스레드를 쉬지 않고 붙잡은 가장 긴 시간(Long Tasks API). 이 동안에는 입력도 페인트도 처리되지 않는다. 50ms 미만은 보고되지 않는다.",
  },
  // 02 로딩 표시
  loadingVisible: {
    name: "로딩 표시가 보인 시간",
    description: "'집계 중...' 문구가 실제로 화면에 그려져 있던 시간. 프레임마다 DOM을 확인해 잰다.",
  },
  resultShown: {
    name: "결과 표시까지",
    description: "클릭한 순간부터 최종 결과가 화면에 그려지기까지 걸린 시간.",
  },
  // 04 useLayoutEffect
  wrongPaint: {
    name: "잘못된 위치가 그려진 횟수",
    description: "팝오버를 연 횟수 중, 위치를 고치기 전 모습이 한 프레임이라도 화면에 그려진 횟수.",
  },
  // 05 무한 렌더링
  renders: {
    name: "렌더 횟수",
    description: "실행 버튼을 한 번 누른 뒤 1초 동안 컴포넌트 함수가 실행된 횟수.",
  },
  requests: {
    name: "요청 횟수",
    description: "실행 버튼을 한 번 누른 뒤 1초 동안 상품 목록을 요청한 횟수. 응답은 20ms 뒤에 온다고 가정한다.",
  },
  frames: {
    name: "그려진 프레임",
    description: "반복이 시작되고 끝날 때까지 브라우저가 화면을 그릴 기회를 얻은 횟수. 0이면 화면이 멈춘 것이다.",
  },
} as const;

// ---------------------------------------------------------------------------
// Playwright로 측정한 결과 (5회 측정의 중앙값). 단위는 이름에 적지 않은 경우 ms
// 매번 페이지를 새로 열고 실제 마우스 클릭을 보낸다.

export const ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 1280×900 · 프로덕션 빌드 · CPU 제한 없음 · 페이지를 새로 열어 5회 측정한 중앙값";

export const MEASURED = {
  // 11.1 메시지 4개인 목록에서 '메시지 보내기' 1회
  chat: { handler: { gapPx: 40, nextPaint: 31 }, layout: { gapPx: 0, nextPaint: 31 } },
  // 11.2 400ms 집계
  report: {
    blocked: { nextPaint: 422, loading: 0, shown: 422 },
    painted: { nextPaint: 32, loading: 402, shown: 433 },
  },
  // 11.3 행 150개(행마다 1.5ms) 표를 7일 → 30일로 전환. longest 0은 50ms를 넘는 작업이 없었다는 뜻
  period: {
    sync: { nextPaint: 249, longest: 228, shown: 249 },
    transition: { nextPaint: 39, longest: 0, shown: 267, slices: 38, frames: 16 },
  },
  // 11.4 팝오버 20회 열기. 나머지는 마지막으로 연 1회
  popover: { opens: 20, effect: { wrong: 20, nextPaint: 14.4 }, layout: { wrong: 0, nextPaint: 14.5 } },
  // 11.5 '실행' 1회
  loops: {
    render: { renders: 52, frames: 0 },
    layout: { renders: 53, frames: 0 },
    effect: { renders: 34539, frames: 60 },
  },
  products: { object: { requests: 46, renders: 46 }, primitive: { requests: 1, renders: 2 } },
} as const;

export const fmt = (value: number) => value.toLocaleString("ko-KR");

/** 개선 전/후 변화율 (예: "-91%") */
export function change(before: number, after: number) {
  const rate = Math.round(((after - before) / before) * 100);
  return `${rate > 0 ? "+" : ""}${rate}%`;
}
