// reducer-lifted-state 글에서 쓰는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  commitsPerClick: {
    name: "클릭당 렌더 커밋 수",
    description:
      "수량 +버튼을 한 번 누를 때 수량 영역(선택기·주문 요약)이 화면에 반영된 커밋의 평균 횟수. 한 커밋은 React가 DOM을 한 번 갱신한 단위다. 1이 이상적이다.",
  },
  mismatchedCommits: {
    name: "어긋난 커밋 수",
    description:
      "수량 선택기와 주문 요약이 서로 다른 수량을 보여 준 채로 커밋된 횟수. useLayoutEffect에서 두 DOM의 텍스트를 비교해 센다. 0이어야 한다.",
  },
  impossibleRenders: {
    name: "불가능한 상태가 렌더된 횟수",
    description:
      "결제 영역에 로딩·오류·완료 표시 중 둘 이상이 동시에 그려진 렌더의 수(예: 로딩 중인데 오류도 보임). DOM의 표시 요소를 직접 세므로 상태 구현과 무관하게 같은 기준이다. 0이어야 한다.",
  },
} as const;

// 측정 시나리오(수량): /topics/patterns/reducer-lifted-state 를 5번 새로 열고, 변형(bad, good)마다
// 수량 +버튼(data-action="qty-plus-<변형>")을 10번 클릭한다(클릭 사이 50ms). 300ms 기다린 뒤
// data-stat "commits-<변형>"을 클릭 수(10)로 나눈 값(클릭당 커밋)과 "mismatched-<변형>"을 읽어 중앙값을 쓴다.
// 측정 시나리오(결제): 같은 페이지에서 변형마다 결제 버튼(data-action="pay-<변형>")을 눌러 첫 시도가 실패한
// 것을 확인하고([data-flag="error"]), 같은 버튼으로 재시도해 완료([data-flag="data"])까지 기다린다.
// 300ms 뒤 data-stat "impossible-<변형>" 값을 읽어 중앙값을 쓴다.
export const MEASURED = {
  sync: {
    bad: { commitsPerClick: "3회", mismatchedCommits: "20회" },
    good: { commitsPerClick: "1회", mismatchedCommits: "0회" },
  },
  checkout: {
    bad: { impossibleRenders: "2회" },
    good: { impossibleRenders: "0회" },
  },
};
