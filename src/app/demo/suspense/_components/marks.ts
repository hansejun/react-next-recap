// 데모 페이지 안에서 "무슨 일이 언제 일어났는지" 기록하는 표식.
// 레이아웃의 인라인 스크립트가 window.__marks를 만들고, DOM에 [data-mark] 요소가 도착할 때마다 시각을 적는다.

declare global {
  interface Window {
    __marks?: Record<string, number>;
  }
}

/** 처음 한 번만 기록한다 */
export function mark(name: string) {
  if (typeof window === "undefined") return;
  window.__marks ??= {};
  window.__marks[name] ??= Math.round(performance.now());
}

/**
 * HTML 파싱 초기에 실행되는 스크립트. JS 번들이 내려오기 전에 도착한 요소도 기록하려면 인라인이어야 한다.
 * - [data-mark] 요소가 DOM에 들어온 시각 (숨겨진 스트리밍 조각은 제자리로 옮겨진 뒤에 센다)
 * - 첫 pointerdown 시각 (하이드레이션 전에 누른 클릭도 기록하려고 React보다 먼저 등록한다)
 */
export const MARK_SCRIPT = `
(function () {
  var marks = (window.__marks = window.__marks || {});
  marks.htmlStart = Math.round(performance.now());
  function scan() {
    var nodes = document.querySelectorAll("[data-mark]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest("[hidden]")) continue;
      var name = el.getAttribute("data-mark");
      if (!(name in marks)) marks[name] = Math.round(performance.now());
    }
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  scan();
  document.addEventListener("pointerdown", function (event) {
    if (!("pointerdown" in marks)) marks.pointerdown = Math.round(event.timeStamp);
  }, true);
})();
`;
