// 하이드레이션 데모에서 "불일치가 났는지, 서버 HTML이 버려졌는지"를 기록하는 장치.
// 레이아웃의 인라인 스크립트가 React보다 먼저 실행되어 window.__hyd를 만든다.

export interface HydrationProbe {
  /** 하이드레이션 오류로 판단한 메시지들 */
  errors: string[];
  /** [data-probe] 영역 안에서 DOM에서 제거된 요소 수 (서버 HTML을 버리고 다시 그린 흔적) */
  discardedNodes: number;
  /** 통째로 제거된 [data-probe] 영역의 이름 */
  discarded: string[];
  /** 기록을 멈췄는지 (하이드레이션이 끝난 뒤의 조작은 세지 않는다) */
  done?: boolean;
}

declare global {
  interface Window {
    __hyd?: HydrationProbe;
  }
}

/**
 * HTML 파싱 초기에 실행되는 스크립트.
 * - 하이드레이션 오류: React는 불일치를 복구한 뒤 오류를 window의 error 이벤트(reportError)나
 *   console.error로 알린다. 둘 다 가로채 메시지를 모은다. 프로덕션에서는 "Minified React error #418"처럼 번호만 온다.
 * - 버려진 서버 HTML: React가 불일치를 복구하려고 서버 HTML을 지우고 클라이언트에서 다시 그리면
 *   기존 노드가 DOM에서 제거된다. [data-probe] 영역 안에서 제거된 요소를 센다.
 *   스트리밍 조각을 숨김 영역([hidden])에서 제자리로 옮기는 것은 버리는 것이 아니므로 제외한다.
 */
export const PROBE_SCRIPT = `
(function () {
  var h = (window.__hyd = { errors: [], discardedNodes: 0, discarded: [] });
  var pattern = /hydrat|#418|#419|#423|#425|did not match|server rendered/i;
  function record(message) {
    message = String(message || "");
    if (pattern.test(message)) h.errors.push(message.slice(0, 300));
  }
  window.addEventListener("error", function (event) {
    record((event.error && event.error.message) || event.message);
  }, true);
  var originalError = console.error;
  console.error = function () {
    try {
      record(Array.prototype.map.call(arguments, function (arg) {
        return arg && arg.message ? arg.message : String(arg);
      }).join(" "));
    } catch (e) {}
    return originalError.apply(console, arguments);
  };
  new MutationObserver(function (records) {
    if (h.done) return;
    records.forEach(function (m) {
      var target = m.target;
      if (target.nodeType !== 1 || target.closest("[hidden]")) return;
      var insideProbe = !!target.closest("[data-probe]");
      m.removedNodes.forEach(function (node) {
        if (node.nodeType !== 1 || node.hasAttribute("hidden")) return;
        var probes = node.querySelectorAll("[data-probe]");
        var isProbe = node.hasAttribute("data-probe");
        if (!insideProbe && !isProbe && probes.length === 0) return;
        h.discardedNodes += 1 + node.querySelectorAll("*").length;
        if (isProbe) h.discarded.push(node.getAttribute("data-probe"));
        probes.forEach(function (p) { h.discarded.push(p.getAttribute("data-probe")); });
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
`;
