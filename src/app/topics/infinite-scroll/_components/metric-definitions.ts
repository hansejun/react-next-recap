// 무한 스크롤 주제에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  loaded: {
    name: "불러온 게시물",
    description: "지금까지 API로 받아 목록 상태에 들어 있는 게시물 수.",
  },
  domNodes: {
    name: "DOM 노드 수",
    description:
      "스크롤 영역 안에 실제로 만들어진 요소의 수. 많을수록 스타일 계산·레이아웃·메모리 비용이 커집니다. 가상화하면 불러온 게시물 수와 상관없이 일정합니다.",
  },
  cardRenders: {
    name: "카드 렌더 횟수",
    description:
      "PostCard 컴포넌트 함수가 실행된 누적 횟수. 새 페이지가 붙을 때 이미 그려진 카드까지 다시 렌더되면 불러온 수의 제곱에 비례해 늘어납니다.",
  },
  triggerCalls: {
    name: "트리거 콜백 실행",
    description:
      "'다음 페이지를 불러올지' 판단하는 코드가 실행된 횟수. scroll 이벤트는 스크롤하는 내내 실행되고, IntersectionObserver는 감시 요소의 보임 상태가 바뀔 때만 실행됩니다.",
  },
  requests: {
    name: "API 요청 수",
    description: "목록 API를 호출한 횟수. 600개를 30개씩 받으면 20회가 정상입니다.",
  },
  duplicates: {
    name: "중복 게시물",
    description:
      "같은 id가 목록에 두 번 들어온 수. offset 방식에서는 스크롤하는 사이 새 글이 등록되면 목록이 밀려 이미 받은 글이 다음 페이지에 다시 옵니다.",
  },
  stalls: {
    name: "바닥에서 로딩을 기다린 횟수",
    description:
      "휠을 굴렸는데 다음 데이터가 아직 없어 더 내려가지 못한 횟수(50ms마다 100px씩 스크롤). 사용자가 로딩을 기다리며 스크롤을 멈춘 횟수입니다.",
  },
  restoreGap: {
    name: "뒤로 가기 후 위치 오차",
    description:
      "150번째 근처까지 내려가 카드를 열었다가 뒤로 갔을 때, 떠나기 전 스크롤 위치와 돌아온 뒤 위치의 차이(px). 0이면 보던 위치로 돌아온 것입니다.",
  },
} as const;

// Playwright로 측정한 결과 (5회 측정의 중앙값)
// 환경: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start)
// 스크롤 시나리오: 높이 480px 스크롤 영역에서 50ms마다 100px씩 휠 스크롤해 마지막 게시물까지 이동.
//                 150개, 300개를 불러온 시점에 "새 글 3개 등록"을 한 번씩 누른다.
// 복원 시나리오: 14,400px(150번째 카드) 이상 내려가 화면 가운데 카드를 열고 "목록으로"를 누른다.
export const MEASURED = {
  naive: {
    domNodes: "4,855개",
    stalls: "28회",
    duplicates: "6개",
    restoreGap: "14,474px",
  },
  optimized: {
    domNodes: "93개",
    stalls: "0회",
    duplicates: "0개",
    restoreGap: "0px",
  },
} as const;

export const CHANGE = {
  domNodes: "-98%",
  stalls: "-28회",
  duplicates: "-6개",
  restoreGap: "-14,474px",
} as const;
