// 무한 스크롤 주제에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  loaded: {
    name: "불러온 게시물",
    description: "지금까지 API로 받아 목록 상태에 들어 있는 게시물 수.",
  },
  domNodes: {
    name: "DOM 노드 수",
    description:
      "스크롤 영역 안에 실제로 만들어진 요소의 수. 많을수록 스타일 계산·레이아웃·메모리 비용이 커진다. 가상화하면 불러온 게시물 수와 무관하게 일정해진다.",
  },
  cardRenders: {
    name: "카드 렌더 횟수",
    description:
      "PostCard 컴포넌트 함수가 실행된 누적 횟수. 새 페이지가 붙을 때 이미 그려진 카드까지 다시 렌더되면 불러온 수의 제곱에 비례해 늘어난다.",
  },
  triggerCalls: {
    name: "트리거 콜백 실행",
    description:
      "'다음 페이지를 불러올지' 판단하는 코드가 실행된 횟수. scroll 이벤트는 스크롤하는 내내 실행되고, IntersectionObserver는 감시 요소의 보임 상태가 바뀔 때만 실행된다.",
  },
  requests: {
    name: "API 요청 수",
    description: "목록 API를 호출한 횟수. 600개를 30개씩 받으면 20회가 정상이다.",
  },
  duplicates: {
    name: "중복 게시물",
    description:
      "같은 id가 목록에 두 번 들어온 수. offset 방식에서는 스크롤하는 사이 새 글이 등록되면 목록이 밀려 이미 받은 글이 다음 페이지에 다시 온다.",
  },
  stalls: {
    name: "스크롤이 바닥에 막힌 횟수",
    description:
      "휠을 굴렸는데 다음 데이터가 아직 없어 더 내려가지 못한 횟수(50ms마다 100px씩 스크롤). 사용자가 로딩을 기다리며 멈춘 순간의 수다.",
  },
  scrollDuration: {
    name: "600개 끝까지 도달 시간",
    description: "50ms마다 100px씩 스크롤해 마지막 게시물에 닿을 때까지 걸린 시간. 바닥에서 로딩을 기다리며 멈춘 만큼 길어진다.",
  },
  heap: {
    name: "JS 힙 사용량",
    description: "600개를 모두 불러온 뒤 가비지 컬렉션을 강제로 실행하고 측정한 JavaScript 힙 크기.",
  },
  layoutDuration: {
    name: "스타일·레이아웃 시간",
    description:
      "시나리오 전체에서 브라우저가 스타일 재계산과 레이아웃에 쓴 시간의 합(Chrome DevTools Protocol의 RecalcStyleDuration + LayoutDuration).",
  },
  scriptDuration: {
    name: "스크립트 실행 시간",
    description: "시나리오 전체에서 JavaScript 실행에 쓴 시간의 합(Chrome DevTools Protocol의 ScriptDuration).",
  },
  restoreGap: {
    name: "뒤로 가기 후 위치 오차",
    description:
      "150번째 근처까지 내려가 카드를 열었다가 뒤로 갔을 때, 떠나기 전 스크롤 위치와 돌아온 뒤 위치의 차이(px). 0이면 보던 자리로 돌아온 것이다.",
  },
  restoreRequests: {
    name: "뒤로 가기 시 재요청",
    description: "뒤로 가서 목록이 다시 마운트될 때 새로 보낸 API 요청 수. 캐시가 남아 있으면 0이다.",
  },
} as const;

// Playwright로 측정한 결과 (5회 측정의 중앙값)
// 환경: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start)
// 스크롤 시나리오: 높이 480px 스크롤 영역에서 50ms마다 100px씩 휠 스크롤해 마지막 게시물까지 이동.
//                 150개, 300개를 불러온 시점에 "새 글 3개 등록"을 한 번씩 누른다.
// 복원 시나리오: 14,400px(150번째 카드) 이상 내려가 화면 가운데 카드를 열고 "목록으로"를 누른다.
export const MEASUREMENT_ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 높이 480px 스크롤 영역에서 50ms마다 100px씩 스크롤해 600개 끝까지 이동 · 150개, 300개를 불러온 시점에 새 글 3개씩 등록 · 뒤로 가기는 150번째 카드 근처에서 카드를 열었다가 복귀 · 5회 측정 중앙값";

export const MEASURED = {
  naive: {
    domNodes: "4,855개",
    cardRenders: "13,206회",
    triggerCalls: "582회",
    stalls: "28회",
    scrollDuration: "35.0초",
    duplicates: "6개",
    restoreGap: "14,474px",
    restoreRequests: "1회",
    heap: "6.8MB",
    scriptDuration: "473ms",
    layoutDuration: "174ms",
  },
  optimized: {
    domNodes: "93개",
    cardRenders: "600회",
    triggerCalls: "38회",
    stalls: "0회",
    scrollDuration: "33.2초",
    duplicates: "0개",
    restoreGap: "0px",
    restoreRequests: "0회",
    heap: "5.1MB",
    scriptDuration: "941ms",
    layoutDuration: "740ms",
  },
} as const;

export const CHANGE = {
  domNodes: "-98%",
  cardRenders: "-95%",
  triggerCalls: "-93%",
  stalls: "-28회",
  scrollDuration: "-5%",
  duplicates: "-6개",
  restoreGap: "-100%",
  restoreRequests: "-1회",
  heap: "-25%",
  scriptDuration: "+99%",
  layoutDuration: "+326%",
} as const;
