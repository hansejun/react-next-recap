// 에러 바운더리 주제에서 사용하는 지표 정의 (대시보드 데모의 현재 상태 패널이 사용)

export const METRIC = {
  aliveWidgets: {
    name: "사용 가능한 위젯",
    description:
      "에러가 난 뒤에도 화면에 남아 정상 동작하는 위젯 수(전체 3개). 에러와 무관한 기능이 얼마나 남았는지 보여 줍니다.",
  },
  memoLength: {
    name: "보존된 메모 글자 수",
    description:
      "메모 위젯에 입력해 둔 글자 중 화면에 남아 있는 수. 메모는 컴포넌트 state에만 있어서 위젯이 언마운트되면 사라집니다.",
  },
  reports: {
    name: "수집된 에러 리포트",
    description:
      "에러 바운더리의 onError로 수집 도구에 전달된 에러 수. 수집되지 않은 에러는 사용자가 알려 주기 전까지 개발자가 알 수 없습니다.",
  },
} as const;
