// 측정 시나리오: 프로덕션 빌드에서 글을 열고 [data-action=<plain|memo>-color]를 5번 눌러
// [data-stat=<plain|memo>-delay]의 중앙값을 읽는다. 이를 새 브라우저에서 5번 되풀이해 중앙값을 적는다.

export const DELAY = {
  name: "클릭 후 화면 반영",
  description: "버튼을 누른 때부터 바뀐 화면이 그려질 때까지 걸린 시간. 짧을수록 좋습니다. 100ms를 넘으면 늦다고 느끼기 쉽습니다.",
};
