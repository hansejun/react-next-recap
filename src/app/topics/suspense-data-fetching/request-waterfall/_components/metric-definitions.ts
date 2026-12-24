// '하늘'을 누른 순간을 0으로 잰 시각(ms). 프로덕션 빌드, Chromium, 5회 중앙값.
// 가짜 API의 응답 시간은 사용자 정보 700ms, 활동 기록 600ms다.

export const REQUEST_TRACE = {
  sequential: { user: { from: 2, to: 703 }, activity: { from: 707, to: 1309 }, userShown: 709, shown: 1314 },
  parallel: { user: { from: 0, to: 700 }, activity: { from: 0, to: 602 }, userShown: 710, shown: 710 },
};
