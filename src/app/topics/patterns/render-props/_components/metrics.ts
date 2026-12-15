// 지표 이름·설명 (실시간 패널과 성과 표가 같은 설명을 쓴다)
export const METRIC = {
  wrapperDepth: {
    name: "래퍼 컴포넌트 깊이",
    description:
      "로직을 재사용하려고 render props 컴포넌트를 중첩했을 때, 실제 내용 위에 쌓이는 래퍼 컴포넌트의 수. React 트리가 그만큼 깊어진다.",
  },
  indentSteps: {
    name: "들여쓰기 단계",
    description: "가장 안쪽 JSX가 return 문 기준으로 몇 단계 들여쓰기되는지. 중첩될수록 코드가 오른쪽으로 밀린다.",
  },
  rowRenders: {
    name: "행 렌더 횟수",
    description:
      "관련 없는 카운터 버튼을 1회 눌렀을 때 다시 렌더된 행 컴포넌트의 수. 목록 데이터는 하나도 바뀌지 않았으므로 이상적인 값은 0이다.",
  },
} as const;

/**
 * 측정 시나리오 (프로덕션 빌드, Playwright, 새 context 5회 반복 후 중앙값)
 * - nesting: 예제 코드에서 직접 센 값 (wrapperDepth는 데모가 Context로 센 값과 일치하는지 스크립트가 함께 확인한다)
 * - rows: /topics/patterns/render-props 를 열고, 세 변형(인라인 / useCallback / rowComponent) 각각에서
 *   "카운터 +1" 버튼(data-action="count-<variant>")을 1회 누른 뒤 400ms 대기하고
 *   data-stat="rows-<variant>" 값(마지막 클릭에서 다시 렌더된 행 수)을 읽는다.
 */
export const MEASURED = {
  nesting: {
    wrapperDepth: { before: "3개", after: "0개", change: "-3개" },
    indentSteps: { before: "3단계", after: "0단계", change: "-3단계" },
  },
  rows: {
    inline: "1,000회",
    callback: "0회",
    component: "0회",
    changeCallback: "-100%",
    changeComponent: "-100%",
  },
} as const;
