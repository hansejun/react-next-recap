// 대시보드 데모가 기록하고 실시간 지표 패널이 읽는 카운터 (렌더 중이 아니라 effect·이벤트 핸들러·콜백에서만 변경한다)

export const dashboardStats = {
  /** 추천 API 요청 수 */
  requests: 0,
  /** onError로 수집한 에러 리포트 수 */
  reports: 0,
};

export function resetDashboardStats() {
  dashboardStats.requests = 0;
  dashboardStats.reports = 0;
}

/**
 * 에러 리포트 전송 (학습용). 실제 서비스라면 Sentry.captureException 같은 수집 도구를 호출하는 자리다.
 * componentStack으로 어느 컴포넌트에서 터졌는지 알 수 있다.
 */
export function reportError(error: unknown, info: { componentStack?: string | null }) {
  dashboardStats.reports += 1;
  console.info("[에러 리포트]", error, info.componentStack);
}
