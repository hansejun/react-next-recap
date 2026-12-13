// 에러 바운더리 주제에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  aliveWidgets: {
    name: "사용 가능한 위젯",
    description:
      "에러가 난 뒤에도 화면에 남아 정상 동작하는 위젯 수(전체 3개). 에러와 무관한 기능이 얼마나 살아남았는지를 나타낸다.",
  },
  domNodes: {
    name: "앱 DOM 노드 수",
    description: "대시보드 앱 루트 안에 남아 있는 요소 수. 0이면 화면이 통째로 비었다는 뜻이다.",
  },
  memoLength: {
    name: "보존된 메모 글자 수",
    description:
      "메모 위젯에 입력해 둔 글자 중 화면에 남아 있는 수. 메모는 컴포넌트 state에만 있어서 위젯이 언마운트되면 사라진다.",
  },
  reports: {
    name: "수집된 에러 리포트",
    description:
      "에러 바운더리의 onError로 수집 도구에 전달된 에러 수. 수집되지 않은 에러는 사용자가 알려 주기 전까지 개발자가 알 수 없다.",
  },
  requests: {
    name: "추천 API 요청 수",
    description: "추천 글 API를 호출한 누적 횟수.",
  },
  recoveryTime: {
    name: "복구 시간",
    description:
      "서버가 정상으로 돌아온 뒤, 사용자가 복구 조작(브라우저 새로고침 또는 '다시 시도' 클릭)을 한 순간부터 추천 글이 다시 보일 때까지 걸린 시간.",
  },
  recoveryRequests: {
    name: "복구에 든 네트워크 요청",
    description: "복구 과정에서 브라우저가 보낸 전체 네트워크 요청 수(문서, 스크립트, 스타일, API 포함).",
  },
  memoAfterRecovery: {
    name: "복구 후 메모 글자 수",
    description: "복구가 끝난 뒤 메모 위젯에 남아 있는 글자 수. 새로고침으로 복구하면 입력하던 내용을 잃는다.",
  },
  caughtKinds: {
    name: "폴백으로 안내된 에러 유형",
    description:
      "렌더링 중 에러, 이벤트 핸들러 에러, 비동기 에러 세 가지 중 에러 바운더리의 폴백 UI로 이어진 유형 수.",
  },
  silentFailures: {
    name: "조용히 실패한 유형",
    description:
      "에러가 났는데 화면에 아무 변화가 없어 사용자가 실패를 알 수 없는 유형 수. 전역 error·unhandledrejection 이벤트로만 감지된다.",
  },
} as const;

// Playwright로 측정한 결과 (5회 측정의 중앙값)
// 환경: macOS · Apple Silicon · Chrome(headless) · 프로덕션 빌드(next build && next start) · localhost
// 대시보드 시나리오: 메모에 22자를 입력 → "추천 API가 깨진 응답을 보내게 하기" 체크 → 추천 글 "새로고침" 클릭 → 800ms 뒤 측정.
//   복구는 서버가 정상으로 돌아왔다고 보고, 미사용은 브라우저 새로고침, 사용은 체크 해제 후 "다시 시도" 클릭.
// 에러 유형 시나리오: 세 버튼을 하나씩 눌러 500ms 뒤 폴백 UI가 표시됐는지 확인.
export const MEASUREMENT_ENV =
  "macOS(Apple Silicon) · Chrome(headless) · 프로덕션 빌드 · localhost · 메모 22자 입력 후 추천 API가 깨진 응답을 보내게 하고 추천 글을 새로고침 · 복구는 브라우저 새로고침(미사용)과 '다시 시도' 클릭(사용) · 5회 측정 중앙값";

export const MEASURED = {
  without: {
    aliveWidgets: "0 / 3",
    domNodes: "1개",
    memoLength: "0자",
    reports: "0건",
    recoveryTime: "246ms",
    recoveryRequests: "15건",
    memoAfterRecovery: "0자",
  },
  withBoundary: {
    aliveWidgets: "2 / 3",
    domNodes: "21개",
    memoLength: "22자",
    reports: "1건",
    recoveryTime: "219ms",
    recoveryRequests: "1건",
    memoAfterRecovery: "22자",
  },
  // 에러 유형 데모 (uncaught 글)
  unhandled: { caughtKinds: "1 / 3", silentFailures: "2개" },
  handled: { caughtKinds: "3 / 3", silentFailures: "0개" },
} as const;
