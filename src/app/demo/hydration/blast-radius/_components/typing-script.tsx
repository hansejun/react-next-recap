// 하이드레이션 전에 친 글자를 세는 인라인 스크립트. React보다 먼저 실행되어야 하므로 본문 앞에 둔다.
// - __typed: 실제로 친 글자 수 (keydown 중 글자 키)
// - __maxLong: 가장 긴 Long Task (ms)
const SCRIPT = `
(function () {
  window.__typed = 0;
  window.__maxLong = 0;
  window.addEventListener("keydown", function (e) {
    if (e.key.length === 1) window.__typed += 1;
  }, true);
  try {
    new PerformanceObserver(function (list) {
      list.getEntries().forEach(function (entry) {
        window.__maxLong = Math.max(window.__maxLong, Math.round(entry.duration));
      });
    }).observe({ type: "longtask", buffered: true });
  } catch (e) {}
})();
`;

export function TypingScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
