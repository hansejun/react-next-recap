// 지표 이름·설명 (실시간 패널과 성과 표가 같은 설명을 쓴다)
export const METRIC = {
  remounts: {
    name: "리마운트 횟수",
    description:
      "컴포넌트가 언마운트되고 새로 마운트된 횟수(최초 마운트 제외). 리마운트되면 내부 state, 포커스, DOM이 모두 초기화됩니다.",
  },
  impressions: {
    name: "노출 이벤트 수",
    description:
      "카드 3개를 스크롤로 지나갔다가 되돌아왔을 때 기록된 노출 이벤트 수. 카드마다 한 번만 기록해야 하므로 기대값은 3입니다.",
  },
  variantChanges: {
    name: "변형이 바뀐 횟수",
    description: "같은 사용자 id로 화면을 10번 다시 렌더했을 때, 이전 노출과 다른 변형이 배정된 횟수. 같은 입력이면 같은 변형이 나오므로 0입니다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값)
 * - remount: /topics/patterns/hoc 를 열고, 렌더 중 생성(bad)·모듈 최상위 생성(good) 입력창에 각각 "hello"를 입력한 뒤
 *   부모의 관련 없는 버튼(data-action="bump-bad" / "bump-good")을 5회 클릭하고 300ms 대기한다.
 *   data-stat="remounts-bad|good" 값과, 입력창(data-input="bad|good")에 "hello"가 남아 있는지를 읽는다.
 *   결과: 렌더 중 생성은 5회 리마운트·입력값 사라짐, 최상위 생성은 0회·유지.
 */
