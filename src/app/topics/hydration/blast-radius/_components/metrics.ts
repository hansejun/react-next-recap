// 09.6 blast-radius 전용 지표 정의. 데모 안에 보이는 값의 설명에 쓴다.

export const METRIC = {
  lostChars: {
    name: "사라진 입력 글자",
    description:
      "하이드레이션 전에 입력창에 친 글자 중 하이드레이션 뒤 입력창에 남아 있지 않은 글자 수. 서버 HTML의 input이 새 input으로 교체되면 사라집니다.",
  },
  longTask: {
    name: "최장 Long Task",
    description: "메인 스레드를 50ms 넘게 붙잡은 작업(Long Task) 중 가장 긴 것. 이 시간 동안은 클릭·입력에 반응할 수 없습니다.",
  },
} as const;
