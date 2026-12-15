// 테마 깜빡임을 재기 위한 측정 스크립트 (측정 장치이며 해결책의 일부가 아니다).
// 카드([data-theme-card])의 data-theme이 저장된 값과 같아진 시각(matchedAt)과
// 첫 페인트 시각(fcp)을 기록한다. 깜빡임 시간 = 첫 페인트 이후 matchedAt까지의 시간.
const SCRIPT = `
(function () {
  var f = (window.__flash = { saved: "light", matchedAt: null, fcp: null });
  try { f.saved = localStorage.getItem("demo-theme") === "dark" ? "dark" : "light"; } catch (e) {}
  function check() {
    if (f.matchedAt !== null) return;
    var card = document.querySelector("[data-theme-card]");
    if (card && card.getAttribute("data-theme") === f.saved) f.matchedAt = performance.now();
  }
  new MutationObserver(check).observe(document, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["data-theme"],
  });
  new PerformanceObserver(function (list) {
    list.getEntries().forEach(function (e) {
      if (e.name === "first-contentful-paint") f.fcp = e.startTime;
    });
  }).observe({ type: "paint", buffered: true });
})();
`;

export function FlashProbe() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
