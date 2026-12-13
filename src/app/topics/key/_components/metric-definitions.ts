// key 주제에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  mismatched: {
    name: "엉뚱한 항목에 붙은 체크",
    description:
      "사용자가 체크한 항목과 지금 그 체크가 표시된 항목이 다른 경우의 수. 0이 아니면 화면이 사용자의 조작과 다른 내용을 보여 주고 있다는 뜻이다.",
  },
  checks: {
    name: "남아 있는 체크",
    description: "조작 뒤에도 유지된 체크 수(조작 전 3개). 행이 언마운트되면 그 행의 state인 체크도 사라진다.",
  },
  rowRenders: {
    name: "행 렌더 횟수",
    description:
      "마지막 조작으로 Row 컴포넌트 함수가 실행된 횟수. Row는 memo로 감싸져 있어 같은 key의 행에 같은 props가 오면 건너뛴다.",
  },
  mounts: {
    name: "행 마운트",
    description: "마지막 조작으로 새로 만들어진 Row 수. 마운트되면 state가 초깃값으로 시작하고 DOM도 새로 만든다.",
  },
  unmounts: {
    name: "행 언마운트",
    description: "마지막 조작으로 제거된 Row 수. 언마운트되면 그 행의 state, 입력 중인 값, 포커스가 사라진다.",
  },
  domMutations: {
    name: "DOM 변경 수",
    description:
      "마지막 조작으로 목록 DOM에 일어난 변경 수(MutationObserver로 관찰한 노드 추가·삭제와 텍스트 변경의 합). 속성 변경은 세지 않는다.",
  },
  commitTime: {
    name: "조작 처리 시간",
    description:
      "'맨 앞에 추가' 버튼을 누른 순간부터 React의 렌더링·DOM 반영과 브라우저의 레이아웃 계산이 끝날 때까지 걸린 시간. 20회 반복의 중앙값이다.",
  },
  leakedDraft: {
    name: "전환 후 남은 이전 초안",
    description: "대화 상대를 바꾼 뒤에도 입력창에 남아 있는, 이전 상대에게 쓰던 글자 수.",
  },
  staleRenders: {
    name: "이전 초안이 보인 렌더",
    description:
      "대화 상대는 바뀌었는데 입력창에는 이전 상대에게 쓰던 초안이 들어 있는 상태로 화면에 반영된 렌더 수.",
  },
  switchRenders: {
    name: "전환 1회당 렌더",
    description: "대화 상대를 한 번 바꿨을 때 입력창 컴포넌트가 렌더된 횟수.",
  },
} as const;

// Playwright로 측정한 결과 (5회 측정의 중앙값)
// 환경: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start)
// 목록 시나리오: 할 일 500개 목록에서 위에서부터 3개를 체크 → "맨 앞에 추가" 1회 → 500ms 뒤 측정.
//   처리 시간은 이어서 "맨 앞에 추가"를 20회 반복한 중앙값.
// 초안 시나리오: 민지에게 18자를 입력 → 대화 상대를 서준으로 변경 → 600ms 뒤 측정.
export const MEASUREMENT_ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · 할 일 500개 목록에서 위 3개를 체크한 뒤 '맨 앞에 추가' 1회 · 처리 시간은 이어서 20회 반복한 중앙값 · 5회 측정 중앙값";

export const MEASURED = {
  index: {
    mismatched: "3개",
    checks: "3개",
    rowRenders: "501회",
    mounts: "1개",
    unmounts: "0개",
    domMutations: "504건",
    commitTime: "9.6ms",
  },
  random: {
    mismatched: "0개",
    checks: "0개",
    rowRenders: "501회",
    mounts: "501개",
    unmounts: "500개",
    domMutations: "1,001건",
    commitTime: "17.8ms",
  },
  id: {
    mismatched: "0개",
    checks: "3개",
    rowRenders: "1회",
    mounts: "1개",
    unmounts: "0개",
    domMutations: "1건",
    commitTime: "3.5ms",
  },
  // 초안 데모 (reset-state 글): 18자 입력 후 대화 상대 전환
  draft: {
    none: { leakedDraft: "18자", staleRenders: "1회", switchRenders: "1회" },
    effect: { leakedDraft: "0자", staleRenders: "1회", switchRenders: "2회" },
    key: { leakedDraft: "0자", staleRenders: "0회", switchRenders: "1회" },
  },
} as const;
