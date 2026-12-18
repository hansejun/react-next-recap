// key 주제에서 사용하는 지표 정의 (초안 데모의 표시가 사용)

export const METRIC = {
  staleRenders: {
    name: "이전 초안이 보인 렌더",
    description:
      "대화 상대는 바뀌었는데 입력창에는 이전 상대에게 쓰던 초안이 들어 있는 상태로 화면에 반영된 렌더 수.",
  },
  switchRenders: {
    name: "전환 1회당 렌더",
    description: "대화 상대를 한 번 바꿨을 때 입력창 컴포넌트가 렌더된 횟수.",
  },
} as const;
