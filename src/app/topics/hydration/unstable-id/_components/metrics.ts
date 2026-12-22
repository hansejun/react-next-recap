// 09.5 전용 지표 정의. 데모 안에 보이는 값의 설명에 쓴다.

export const METRIC = {
  inputLookup: {
    name: "id로 못 찾은 입력",
    description:
      "하이드레이션 뒤, React가 렌더에 쓴 id(getElementById 인자)로 DOM에서 자기 입력 요소를 찾지 못한 필드 수 (필드 3개 기준). 포커스 이동·스크롤·테스트 선택자처럼 브라우저 코드가 id로 요소를 찾는 상황을 흉내 낸 값입니다.",
  },
  ariaLookup: {
    name: "id로 못 찾은 aria 대상",
    description:
      "aria-describedby가 가리킬 도움말 요소를 React가 가진 id로 찾지 못한 수 (필드 3개 기준). aria-controls·aria-labelledby도 같은 방식으로 연결이 끊깁니다.",
  },
  gradientLookup: {
    name: "id로 못 찾은 그라데이션",
    description: "SVG fill=\"url(#id)\"가 가리키는 <linearGradient>를 React가 가진 id로 찾지 못한 아이콘 수 (아이콘 2개 기준).",
  },
  labelLink: {
    name: "라벨 연결이 끊긴 입력",
    description:
      "label.control이 자기 입력과 다른 필드 수. 서버 HTML의 htmlFor와 id가 서로 맞으면 React가 속성을 고치지 않아도 0입니다. 라벨 클릭은 DOM의 값으로 동작합니다.",
  },
} as const;
