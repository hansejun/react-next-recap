// 시간·난수·로케일 글 전용 지표 정의. 데모 안에 보이는 값의 설명에 쓴다.

export const METRIC = {
  wrongShown: {
    name: "내 시간대가 아닌 시각이 보인 시간",
    description:
      "작성 시각 글자가 이 브라우저의 로케일·시간대로 만든 값과 다른 채로 화면에 머문 시간. 인라인 스크립트가 실행된 시점부터 값이 맞아질 때까지(ms)를 잽니다.",
  },
  serverBanner: {
    name: "서버 HTML에 배너가 있는가",
    description:
      "서버가 보낸 문서 HTML에 추천 배너가 들어 있었는지. 없으면 사용자는 fallback을 먼저 보고, 브라우저가 배너를 그리는 순간 레이아웃이 움직입니다.",
  },
} as const;
