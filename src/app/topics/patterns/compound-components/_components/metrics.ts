// 지표 이름·설명을 한 곳에 정의한다. 실시간 패널과 성과 표가 같은 설명을 쓴다.

export const METRIC = {
  propCount: {
    name: "설정 props 수",
    description: "children을 제외하고, 사용자가 알아야 하는 공개 props의 총 개수. 예제 코드에서 직접 센 값이다.",
  },
  wrapCorrect: {
    name: "감싸기 켠 상태에서 올바른 패널",
    description: "트리거를 다른 컴포넌트로 감싼 뒤 탭 3개(개요, 스펙, 리뷰)를 차례로 클릭했을 때, 클릭한 탭의 패널이 실제로 보인 횟수(3회 중).",
  },
  selectionKept: {
    name: "탭 추가 후 선택 유지",
    description: "리뷰 탭을 선택한 뒤 맨 앞에 새 탭을 추가했을 때, 여전히 리뷰 패널이 보이면 1, 다른 탭으로 바뀌면 0.",
  },
  lastTabCorrect: {
    name: "추가한 뒤 마지막 탭 클릭",
    description: "맨 앞에 탭을 추가한 직후 마지막 탭(리뷰)을 클릭했을 때 리뷰 패널이 보이면 1, 아니면 0.",
  },
} as const;

// 측정 시나리오 (프로덕션 빌드, Playwright, 새 context로 5회 반복 후 중앙값)
// - propCount: 예제 코드에서 센 값. 모놀리식 Tabs의 설정 props 7개(items, defaultId, renderLabel, renderBadge, showIcon, iconPosition, disabledIds) vs
//   compound의 공개 props 3개(Tabs의 defaultValue, Trigger의 value, Panel의 value).
// - wrapCorrect: 페이지를 연다 -> "트리거를 Badge로 감싸기"(data-action="wrap")를 켠다 -> bad/good 각각에서 탭 개요, 스펙, 리뷰를 차례로 클릭
//   -> 클릭마다 300ms 대기 -> 각 variant의 [data-stat="<variant>-correct"] 값(3회 중 올바른 패널 횟수)을 읽는다.
// - selectionKept: 페이지를 새로 연다(감싸기 꺼짐) -> 각 variant에서 리뷰 탭을 클릭 -> "맨 앞에 탭 추가"(data-action="prepend")를 누른다
//   -> 300ms 대기 -> [data-stat="<variant>-panel"]이 "c"(리뷰)이면 1, 아니면 0.
// - lastTabCorrect: 페이지를 새로 연다 -> "맨 앞에 탭 추가"를 누른다 -> 각 variant의 마지막 탭(data-tab="c")을 클릭 -> 300ms 대기
//   -> [data-stat="<variant>-panel"]이 "c"이면 1, 아니면 0.
export const MEASURED = {
  propCount: { bad: "7개", good: "3개", change: "-57%" },
  wrapCorrect: { bad: "1 / 3회", good: "3 / 3회", change: "+2회" },
  selectionKept: { bad: "다른 탭으로 바뀜", good: "유지", change: "-" },
  lastTabCorrect: { bad: "정상", good: "정상", change: "차이 없음" },
};
