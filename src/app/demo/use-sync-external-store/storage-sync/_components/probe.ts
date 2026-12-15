// 하이드레이션 오류를 기록하는 인라인 스크립트. 레이아웃에서 React보다 먼저 실행된다.
// React는 불일치를 복구한 뒤 오류를 window의 error 이벤트나 console.error로 알린다. 둘 다 가로채 모은다.

declare global {
  interface Window {
    __storageDemo?: { errors: string[] };
  }
}

export const PROBE_SCRIPT = `
(function () {
  var h = (window.__storageDemo = { errors: [] });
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
})();
`;
