// 09.4 external-dom 글 전용 지표 정의. 데모 안에 보이는 값의 설명에 쓴다.

export const METRIC = {
  widgetSurvived: {
    name: "서드파티 요소가 남아 있는가",
    description:
      "외부 스크립트가 삽입한 요소가 하이드레이션이 끝난 뒤에도 화면에 남아 있는지. '사라짐'이면 React가 서버 HTML을 버리고 다시 그리면서 함께 지웠다는 뜻입니다.",
  },
  lostClicks: {
    name: "화면에 반영되지 않은 클릭",
    description:
      "버튼을 눌러 state는 바뀌었는데 화면의 숫자는 그대로인 횟수. 번역 확장이 React가 가진 텍스트 노드를 DOM에서 빼 버리면 React는 이미 DOM에서 빠진 노드를 갱신합니다.",
  },
  extensionAttrs: {
    name: "확장이 단 속성·요소가 남아 있는가",
    description: "확장이 html·body에 단 속성과 body 끝에 붙인 요소가 하이드레이션 뒤에도 남아 있는지.",
  },
} as const;
