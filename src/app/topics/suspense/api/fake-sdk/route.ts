const SDK_DOWNLOAD_DELAY_MS = 500;
const SDK_INIT_DELAY_MS = 400;

/**
 * 가짜 지도 SDK 스크립트 (학습용). 서드파티 SDK처럼 <script>로 불러와 전역 객체에 붙고, init()이 비동기로 끝난다.
 * - 내려받기 500ms, init() 400ms
 * - ?ns=...  전역 이름을 나눠 한 페이지에서 여러 데모가 서로 영향을 주지 않게 한다 (window.FakeMaps_<ns>)
 */
export async function GET(request: Request) {
  const ns = new URL(request.url).searchParams.get("ns") ?? "default";
  await new Promise((resolve) => setTimeout(resolve, SDK_DOWNLOAD_DELAY_MS));

  const js = `
(function () {
  var name = "FakeMaps_" + ${JSON.stringify(ns)};
  var initCount = 0;
  window[name] = {
    get initCount() { return initCount; },
    // 초기화: 인증 확인, 타일 서버 연결 등을 흉내 낸다. 호출할 때마다 실제로 다시 초기화한다.
    init: function (options) {
      initCount++;
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve({
            key: options.key,
            // 지도를 그린다 (이 SDK는 init이 끝난 뒤에만 쓸 수 있다)
            createMap: function (element, center) {
              element.setAttribute("data-map-ready", "");
              element.textContent = "지도: " + center;
            },
            geocode: function (query) { return query ? "서울특별시 성동구 " + query : ""; }
          });
        }, ${SDK_INIT_DELAY_MS});
      });
    }
  };
})();
`;
  return new Response(js, { headers: { "Content-Type": "text/javascript", "Cache-Control": "no-store" } });
}
