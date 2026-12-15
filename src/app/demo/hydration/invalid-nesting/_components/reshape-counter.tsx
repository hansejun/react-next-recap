import { ReshapeStat } from "./reshape-stat";

// 서버가 보낸 HTML이 파싱된 직후(하이드레이션 전) DOM 구조가 JSX와 다른 요소 수를 센다.
// data-expect-parent="<id>"는 "JSX에서 이 요소의 부모는 id가 <id>인 요소"라는 뜻이다.
// 파서가 구조를 고쳤다면 실제 부모(parentElement)가 달라진다.
const SCRIPT = `
(function () {
  var n = 0;
  document.querySelectorAll("[data-expect-parent]").forEach(function (el) {
    var parent = el.parentElement;
    if (!parent || parent.id !== el.getAttribute("data-expect-parent")) n++;
  });
  // DOM에 표시 요소를 직접 붙이면 그 자체가 불일치가 되므로 값만 남기고, 하이드레이션 뒤에 ReshapeStat이 그린다
  window.__reshaped = n;
})();
`;

/** 본문 뒤에 두어, 파싱이 끝난 시점(하이드레이션 전)에 실행되는 스크립트 */
export function ReshapeCounter() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <ReshapeStat />
    </>
  );
}
