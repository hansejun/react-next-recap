// 가짜 지도 SDK를 불러오는 코드. 실제 지도·결제·분석 SDK처럼 <script>로 받은 뒤 init()이 끝나야 쓸 수 있다.

export interface MapsSdk {
  createMap: (element: HTMLElement, center: string) => void;
  geocode: (query: string) => string;
}

interface MapsGlobal {
  readonly initCount: number;
  init: (options: { key: string }) => Promise<MapsSdk>;
}

const API_KEY = "demo-key";

/** 데모마다, 회차마다 전역 이름을 나눈다 (window.FakeMaps_<ns>) */
const sdkUrl = (ns: string) => `/topics/suspense/api/fake-sdk?ns=${ns}`;
const getGlobal = (ns: string) => (window as unknown as Record<string, MapsGlobal | undefined>)[`FakeMaps_${ns}`];

/** 지금까지 init()이 호출된 횟수 */
export const initCount = (ns: string) => getGlobal(ns)?.initCount ?? 0;

const scripts = new Map<string, Promise<void>>();

/** <script>를 한 번만 넣고 로드가 끝나면 이행된다 (두 방식이 함께 쓴다) */
export function loadScript(src: string): Promise<void> {
  let promise = scripts.get(src);
  if (!promise) {
    promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`스크립트를 불러오지 못했습니다: ${src}`));
      document.head.appendChild(script);
    });
    scripts.set(src, promise);
  }
  return promise;
}

/** 스크립트 로드 + init을 한 번에. 부를 때마다 init을 새로 호출한다 (흔한 구현) */
export async function initMapsSdk(ns: string): Promise<MapsSdk> {
  await loadScript(sdkUrl(ns));
  return getGlobal(ns)!.init({ key: API_KEY });
}

const sdks = new Map<string, Promise<MapsSdk>>();

/**
 * Suspense용: 초기화를 하나의 Promise로 만들어 모듈 수준에 보관한다.
 * 몇 번을 부르든, 어느 컴포넌트가 부르든 같은 Promise를 돌려주므로 init은 한 번만 실행된다.
 */
export function loadMapsSdk(ns: string): Promise<MapsSdk> {
  let promise = sdks.get(ns);
  if (!promise) {
    promise = initMapsSdk(ns);
    sdks.set(ns, promise);
  }
  return promise;
}
