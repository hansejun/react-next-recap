// 09.6 blast-radius 전용 지표 정의와 측정값

export const METRIC = {
  lostChars: {
    name: "사라진 입력 글자",
    description:
      "하이드레이션 전에 입력창에 친 글자 중 하이드레이션 뒤 입력창에 남아 있지 않은 글자 수. 서버 HTML의 input이 새 input으로 교체되면 사라진다.",
  },
  longTask: {
    name: "최장 Long Task",
    description: "메인 스레드를 50ms 넘게 붙잡은 작업(Long Task) 중 가장 긴 것. 이 시간 동안은 클릭·입력에 반응할 수 없다.",
  },
} as const;

// 측정 시나리오: 프로덕션 빌드(pnpm build && next start -p 3456, TZ=UTC), Chromium(Playwright),
// CPU 4배 감속 + 네트워크 Fast 3G급(지연 150ms, 1.6Mbps). 각 variant를 새 context로 5번 열고,
// 페이지가 보이자마자(domcontentloaded) 입력창에 12글자를 60ms 간격으로 친 뒤 1.5초 기다려 중앙값을 쓴다.
// bad: 헤더 구석의 불일치 요소가 Suspense 밖. boundary: 그 요소만 Suspense로 감쌈. fixed: 불일치 제거.
export const MEASURED = {
  bad: { hydrationErrors: "1건", discardedNodes: "1822개", lostChars: "12글자", longTask: "1147ms" },
  boundary: { hydrationErrors: "1건", discardedNodes: "1개", lostChars: "0글자", longTask: "1136ms" },
  fixed: { hydrationErrors: "0건", discardedNodes: "0개", lostChars: "0글자", longTask: "1133ms" },
  change: { discardedNodes: "-99.9%", lostChars: "-100%", longTask: "-1%" },
};
