// prop-getters 글에서 쓰는 지표 정의 (데모 칸의 용어 설명)

export const METRIC = {
  opened: {
    name: "열린 패널 수",
    description:
      "FAQ 3개를 차례로 한 번씩 클릭한 뒤 화면에 보이는(hidden이 아닌) 답변 패널의 수. 3이어야 정상이고, 0이면 클릭해도 토글이 동작하지 않은 것입니다.",
  },
  logs: {
    name: "기록된 분석 로그",
    description: "사용하는 쪽이 button에 붙인 onClick(클릭 분석 로그)이 실제로 실행되어 기록한 횟수. 3이어야 정상입니다.",
  },
  missingAria: {
    name: "누락된 aria 속성 수",
    description:
      "렌더된 토글 버튼 3개를 DOM에서 검사해 센 값. 버튼마다 aria-expanded가 없거나, aria-controls가 없거나 가리키는 id의 요소가 없으면 1씩 더한다. 0이어야 정상입니다.",
  },
} as const;
