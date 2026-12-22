// Hydration 주제의 여러 글이 함께 쓰는 지표 정의 (실시간 패널과 성과 표가 같은 설명을 쓴다).
// 글마다 따로 쓰는 지표는 각 글 폴더의 _components/metrics.ts에 둔다.

export const METRIC = {
  hydrationErrors: {
    name: "하이드레이션 오류",
    description:
      "서버 HTML과 브라우저의 첫 렌더 결과가 달라 React가 보고한 오류 수. 프로덕션에서는 'Minified React error #418' 같은 번호로만 나옵니다.",
  },
  discardedNodes: {
    name: "버려진 서버 요소",
    description:
      "불일치를 복구하려고 React가 서버 HTML을 지우고 클라이언트에서 다시 그린 요소 수. 측정 영역([data-probe]) 안에서 DOM에서 제거된 요소를 셉니다.",
  },
  discardedAreas: {
    name: "다시 그린 영역",
    description:
      "서버 HTML이 통째로 버려진 측정 영역. 불일치가 난 곳만이 아니라 가장 가까운 Suspense 경계(없으면 페이지 전체)까지 함께 버려집니다.",
  },
  hydratedAt: {
    name: "하이드레이션 완료",
    description: "페이지 시작부터 레이아웃의 마지막 컴포넌트가 하이드레이션되기까지 걸린 시간.",
  },
} as const;

export type SharedMetricKey = keyof typeof METRIC;
