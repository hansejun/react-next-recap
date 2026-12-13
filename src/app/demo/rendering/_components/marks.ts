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
 * 요소가 DOM에 추가된 직후의 시각이므로 화면에 그려진 시각(paint)보다 약간 이르다.
 */
export const MARK_SCRIPT = `
(function () {
  var marks = (window.__marks = window.__marks || {});
  // 이 스크립트가 실행된 시각 = HTML 본문의 첫 조각이 도착해 파싱되기 시작한 시각
  marks.htmlStart = Math.round(performance.now());
  function scan() {
    var nodes = document.querySelectorAll("[data-mark]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      // 숨겨진 채 도착한 스트리밍 조각(hidden div 안)은 자리로 옮겨진 뒤에 센다
      if (el.closest("[hidden]")) continue;
      var name = el.getAttribute("data-mark");
      if (!(name in marks)) marks[name] = Math.round(performance.now());
    }
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  scan();
})();
`;
