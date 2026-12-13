// 동시성 주제에서 사용하는 성능 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  maxLatency: {
    name: "최대 입력 지연 (INP 근사)",
    description:
      "키를 누른 순간부터 그 결과가 화면에 그려질 때까지 걸린 시간 중 가장 긴 값. Core Web Vitals의 INP(Interaction to Next Paint)와 같은 방식이며 200ms 이하면 '좋음'으로 본다.",
  },
  avgLatency: {
    name: "평균 입력 지연",
    description:
      "16ms 이상 걸린 키 입력들의 입력→화면 반영 시간 평균. 타이핑 내내 체감되는 버벅임의 정도를 나타낸다.",
  },
  longTasks: {
    name: "Long Task 수",
    description:
      "메인 스레드를 50ms 넘게 연속으로 점유한 작업의 개수. Long Task가 실행되는 동안 브라우저는 입력·스크롤·애니메이션을 처리하지 못한다.",
  },
  totalBlockingTime: {
    name: "Total Blocking Time",
    description:
      "각 Long Task에서 50ms를 초과한 시간의 합(TBT). 메인 스레드가 사용자 입력에 응답하지 못하고 막혀 있던 총 시간이다.",
  },
  typingDuration: {
    name: "16자 입력 처리 시간",
    description:
      "50ms 간격으로 16자를 입력했을 때 마지막 키 입력까지 처리되는 데 걸린 시간. 이상적인 값은 약 800ms(16 × 50ms)이며, 메인 스레드가 막히면 키 입력이 밀려 늘어난다.",
  },
} as const;

// Playwright로 측정한 결과 (5회 측정의 중앙값)
// 환경: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start)
// 시나리오: 검색창에 "react concurrent"(16자)를 50ms 간격으로 입력
export const MEASUREMENT_ENV =
  "macOS(Apple Silicon) · Chrome · 프로덕션 빌드 · 검색창에 16자를 50ms 간격으로 입력 · 5회 측정 중앙값";

export const MEASURED = {
  blocking: {
    maxLatency: "272ms",
    avgLatency: "257ms",
    longTasks: "16개",
    totalBlockingTime: "3,236ms",
    typingDuration: "4,869ms",
  },
  deferred: {
    maxLatency: "32ms",
    avgLatency: "24ms",
    longTasks: "0개",
    totalBlockingTime: "0ms",
    typingDuration: "949ms",
  },
} as const;
