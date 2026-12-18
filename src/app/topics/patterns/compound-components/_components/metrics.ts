// 데모의 "올바른 패널"·"보이는 패널" 칸에 붙는 용어 설명.

export const METRIC = {
  wrapCorrect: {
    name: "감싸기 켠 상태에서 올바른 패널",
    description: "트리거를 다른 컴포넌트로 감싼 뒤 탭 3개(개요, 스펙, 리뷰)를 차례로 클릭했을 때, 클릭한 탭의 패널이 실제로 보인 횟수(3회 중).",
  },
  selectionKept: {
    name: "탭 추가 후 선택 유지",
    description: "리뷰 탭을 선택한 뒤 맨 앞에 새 탭을 추가했을 때, 여전히 리뷰 패널이 보이면 1, 다른 탭으로 바뀌면 0.",
  },
} as const;
