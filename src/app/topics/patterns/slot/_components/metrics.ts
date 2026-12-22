// 데모의 "헤더 슬롯"·"DOM 요소 수" 칸에 붙는 용어 설명.

export const METRIC = {
  headerSlot: {
    name: "감쌌을 때 헤더 슬롯 렌더",
    description: "헤더 컴포넌트를 memo로 감싼 상태에서, 카드의 헤더 자리([data-slot=header])에 헤더가 렌더된 개수. 1이면 정상이고, 0이면 슬롯이 사라진 것입니다.",
  },
  buttonElements: {
    name: "링크 버튼 하나의 DOM 요소 수",
    description: "버튼 모양의 링크 하나를 그리기 위해 만들어진 요소 수([data-btn] 요소와 그 후손의 합). 버튼 안에 a를 넣으면 2이고, asChild를 쓰면 1입니다.",
  },
} as const;
