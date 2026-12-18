// presentational-container 글에서 사용하는 지표 정의 (갤러리의 용어 설명)

export const METRIC = {
  previewable: {
    name: "미리볼 수 있는 상태 수",
    description:
      "로딩 · 빈 목록 · 에러 · 정상 네 가지 화면 중, 네트워크를 건드리지 않고 컴포넌트에 값을 넘기는 것만으로 화면에 띄울 수 있는 상태의 수.",
  },
  fakeCalls: {
    name: "가짜 네트워크 호출 수",
    description:
      "네 가지 상태를 모두 화면에 띄우는 데 실제로 일어난 가짜 API(fetchTeam) 호출 수. 컴포넌트가 직접 데이터를 가져오면 상태마다 호출이 필요하다.",
  },
} as const;
