// 데모 칸에 붙는 용어 설명
export const METRIC = {
  wrapperDepth: {
    name: "래퍼 컴포넌트 깊이",
    description:
      "로직을 재사용하려고 render props 컴포넌트를 중첩했을 때, 실제 내용 위에 쌓이는 래퍼 컴포넌트의 수. React 트리가 그만큼 깊어집니다.",
  },
  rowRenders: {
    name: "행 렌더 횟수",
    description:
      "관련 없는 카운터 버튼을 1회 눌렀을 때 다시 렌더된 행 컴포넌트의 수. 목록 데이터는 하나도 바뀌지 않았으므로 이상적인 값은 0입니다.",
  },
} as const;
