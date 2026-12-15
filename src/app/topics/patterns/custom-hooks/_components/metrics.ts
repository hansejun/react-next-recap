// custom-hooks 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  requests: {
    name: "요청 수",
    description: "검색어를 입력하는 동안 가짜 검색 API(searchProducts)가 호출된 횟수. 취소된 요청도 호출은 호출이므로 센다.",
  },
  stale: {
    name: "stale 결과 표시 횟수",
    description:
      "화면에 새 결과가 반영된 순간, 그 결과의 검색어가 입력창의 현재 검색어와 달랐던 횟수. 사용자가 입력과 맞지 않는 결과를 본 횟수다.",
  },
  finalMatch: {
    name: "최종 결과 일치",
    description: "입력을 마치고 2초가 지난 뒤, 화면에 남은 결과가 최종 검색어(coffee grinder)의 결과인지 여부.",
  },
  duplicatedLines: {
    name: "중복된 로직 줄 수",
    description: "헤더 검색과 사이드바 검색에 같은 내용으로 복사된 로직의 줄 수(빈 줄·주석 제외). 고칠 때 두 곳을 모두 고쳐야 하는 줄이다.",
  },
} as const;

// 측정 시나리오 (프로덕션 빌드, Playwright, 5회 새 context 반복, 중앙값)
// - 페이지의 두 실습(data-lab="bad", data-lab="good") 각각에서 수행한다.
// - 헤더 검색창(input[data-search="header"])에 "coffee grinder"를 글자 사이 50ms 간격으로 입력하고 2초 기다린 뒤,
//   [data-stat="requests"], [data-stat="stale"], [data-stat="final-match"] 값을 읽는다.
// - duplicatedLines: 예제 코드(bad-search.tsx)에서 센 값. 두 번째 복사본의 로직 7줄(state 2줄 + onChange 5줄, 빈 줄·주석 제외).
export const MEASURED = {
  requests: { bad: "14회", good: "1회", change: "-93%" },
  stale: { bad: "13회", good: "0회", change: "-100%" },
  finalMatch: { bad: "불일치", good: "일치", change: "-" },
  duplicatedLines: { bad: "7줄", good: "0줄", change: "-7줄" },
};
