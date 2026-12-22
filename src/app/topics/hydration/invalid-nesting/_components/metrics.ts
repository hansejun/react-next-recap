// 이 글 전용 지표 정의. 데모 안에 보이는 "구조가 달라진 요소" 수의 설명에 쓴다.

export const METRIC = {
  reshaped: {
    name: "구조가 달라진 요소",
    description:
      "서버 HTML이 파싱된 직후(하이드레이션 전) 실제 부모가 JSX에서 의도한 부모와 다른 요소 수. 브라우저 파서가 닫거나 옮기거나 끼워 넣은 요소입니다.",
  },
} as const;
