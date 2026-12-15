// 가상화 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export type Mode = "all" | "virtual";

export const METRIC = {
  domRows: {
    name: "DOM의 행 요소 수",
    description: "목록 컨테이너 안에 실제로 존재하는 행 요소(data-row)의 개수. 전부 렌더하면 행 수와 같다.",
  },
  domNodes: {
    name: "DOM 노드 수",
    description: "목록 컨테이너 안의 모든 요소 수(행과 행 안의 요소 포함). 많을수록 스타일 계산·레이아웃·메모리 비용이 커진다.",
  },
  initialRender: {
    name: "초기 렌더 시간",
    description:
      "행 수를 바꾸는 클릭 이벤트가 발생한 시각부터 새 목록이 마운트되고 다음 프레임이 그려진 직후까지 걸린 시간.",
  },
  initialLongTask: {
    name: "초기 렌더 중 최장 Long Task",
    description:
      "행 수를 바꾼 뒤 1.5초 동안 관찰된 가장 긴 Long Task. Long Task는 메인 스레드를 50ms 넘게 점유한 작업으로, 이 시간 동안 입력과 스크롤이 막힌다.",
  },
  scrollLongTaskMax: {
    name: "스크롤 중 최장 Long Task",
    description: "위에서 아래로 wheel 스크롤을 20번 하는 동안 관찰된 가장 긴 Long Task(50ms 초과 작업).",
  },
  scrollLongTaskSum: {
    name: "스크롤 중 Long Task 합계",
    description: "같은 스크롤 동안 관찰된 모든 Long Task의 길이 합. 메인 스레드가 막혀 있던 총 시간에 가깝다.",
  },
  longTaskMax: {
    name: "Long Task 최장",
    description: "마지막 초기화(행 수 변경 또는 초기화 버튼) 이후 관찰된 가장 긴 Long Task. 50ms 이하의 작업은 Long Task가 아니다.",
  },
  longTaskSum: {
    name: "Long Task 합계",
    description: "마지막 초기화 이후 관찰된 모든 Long Task의 길이 합.",
  },
} as const;

export type MeasuredKey =
  | "domRows"
  | "domNodes"
  | "initialRender"
  | "initialLongTask"
  | "scrollLongTaskMax"
  | "scrollLongTaskSum";

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값, 행 수 10,000):
 * 1. /topics/patterns/virtualization 을 열고, 변형마다 행 수 select(data-action="count-<mode>")를 10000으로 바꾼다.
 * 2. 1.5초 뒤 data-stat="domRows-<mode>", "domNodes-<mode>", "initialRender-<mode>", "longTaskMax-<mode>"를 읽는다
 *    (longTaskMax 값이 initialLongTask).
 * 3. 초기화 버튼(data-action="reset-<mode>")을 누르고, 목록 위에 마우스를 올린 뒤 mouse.wheel(0, 400)을 20번(50ms 간격)
 *    수행한다. 1초 뒤 data-stat="longTaskMax-<mode>"(scrollLongTaskMax), "longTaskSum-<mode>"(scrollLongTaskSum)를 읽는다.
 */
export const MEASURED: Record<Mode, Record<MeasuredKey, string>> = {
  all: {
    domRows: "10,000개",
    domNodes: "40,000개",
    initialRender: "291ms",
    initialLongTask: "152ms",
    scrollLongTaskMax: "50ms",
    scrollLongTaskSum: "50ms",
  },
  virtual: {
    domRows: "13개",
    domNodes: "53개",
    initialRender: "19ms",
    initialLongTask: "0ms",
    scrollLongTaskMax: "0ms",
    scrollLongTaskSum: "0ms",
  },
};
