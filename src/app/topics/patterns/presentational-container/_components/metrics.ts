// presentational-container 글에서 사용하는 지표 정의 (실시간 패널과 성과 표가 함께 사용)

export const METRIC = {
  previewable: {
    name: "미리볼 수 있는 상태 수",
    description:
      "로딩 · 빈 목록 · 에러 · 정상 네 가지 화면 중, 네트워크를 건드리지 않고 컴포넌트에 값을 넘기는 것만으로 화면에 띄울 수 있는 상태의 수.",
  },
  fakeCalls: {
    name: "가짜 네트워크 호출 수",
    description:
      "네 가지 상태를 모두 화면에 띄우는 데 실제로 일어난 가짜 API(fetchTeam) 호출 수. 컴포넌트가 직접 데이터를 가져오면 상태마다 호출이 필요하다.",
  },
  files: {
    name: "관련 파일 수",
    description: "이 화면을 구성하는 컴포넌트·훅 파일의 수(공용 가짜 API 파일 제외). 분리의 비용을 보여 준다.",
  },
} as const;

// 측정 시나리오 (프로덕션 빌드, Playwright, 5회 새 context 반복, 중앙값)
// - previewable: 갤러리에서 "컴포넌트가 직접 fetch" 탭과 "props로 렌더" 탭 각각의 [data-stat="previewable"] 값을 읽는다.
// - fakeCalls: 각 탭에서 [data-action="reset-calls"]를 눌러 호출 수를 0으로 만든 뒤,
//   bad 탭은 시나리오 버튼(느린 응답, 빈 응답, 실패, 정상)을 차례로 눌러 4가지 상태를 모두 만들고(각 2.5초 대기),
//   good 탭은 아무 호출 없이 네 타일이 한 번에 렌더되는 것을 확인한 뒤(3초 대기) [data-stat="calls"]를 읽는다.
// - files: 예제 코드에서 센 값(bad-team-list.tsx 1개 / use-team-members.ts + team-member-list.tsx 2개).
export const MEASURED = {
  previewable: { bad: "1개", good: "4개", change: "+3개" },
  fakeCalls: { bad: "4회", good: "0회", change: "-100%" },
  files: { bad: "1개", good: "2개", change: "+1개" },
};
