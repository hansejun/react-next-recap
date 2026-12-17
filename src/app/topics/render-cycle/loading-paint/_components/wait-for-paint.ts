/** 지금까지의 변경이 화면에 그려진 뒤에 이행되는 Promise */
export function waitForPaint() {
  return new Promise<void>((resolve) => {
    // rAF는 페인트 직전에 실행된다. 거기서 예약한 태스크는 페인트가 끝난 뒤에 실행된다
    requestAnimationFrame(() => setTimeout(resolve));
  });
}
