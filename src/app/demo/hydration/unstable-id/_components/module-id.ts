// 모듈 전역 카운터로 ID를 만드는 흔한 구현.
// 모듈 변수는 서버 프로세스에서는 요청이 끝나도 남아 계속 커지고, 브라우저에서는 페이지를 열 때마다 0에서 시작한다.
let nextValue = 0;

export function nextId(prefix: string) {
  return `${prefix}-${nextValue++}`;
}
