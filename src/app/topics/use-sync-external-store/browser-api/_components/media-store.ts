import { useSyncExternalStore } from "react";

/** MediaQueryList 중 이 글에서 쓰는 부분 (데모의 가짜 객체도 같은 모양이다) */
export interface MediaLike {
  readonly matches: boolean;
  addEventListener(type: "change", listener: () => void): void;
  removeEventListener(type: "change", listener: () => void): void;
}

/** 브라우저 API 하나를 여러 컴포넌트가 공유해 구독하는 스토어 */
export function createMediaStore(getMedia: () => MediaLike) {
  const callbacks = new Set<() => void>();
  let media: MediaLike | undefined;
  // 실제 객체는 클라이언트에서 처음 필요할 때만 만든다 (서버에는 window가 없다)
  const read = () => (media ??= getMedia());
  const notify = () => callbacks.forEach((callback) => callback());

  // 컴포넌트 밖에 한 번만 만들어 참조가 바뀌지 않는다
  function subscribe(callback: () => void) {
    // 첫 구독자일 때만 브라우저 API에 리스너를 등록한다
    if (callbacks.size === 0) read().addEventListener("change", notify);
    callbacks.add(callback);
    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) read().removeEventListener("change", notify);
    };
  }
  // 원시값(boolean)을 돌려주므로 값이 같으면 항상 같은 스냅샷이다
  const getSnapshot = () => read().matches;

  return { subscribe, getSnapshot };
}

const stores = new Map<string, ReturnType<typeof createMediaStore>>();

function getMediaStore(query: string) {
  let store = stores.get(query);
  if (!store) {
    store = createMediaStore(() => window.matchMedia(query));
    stores.set(query, store);
  }
  return store;
}

export function useMediaQuery(query: string, serverValue = false) {
  const store = getMediaStore(query);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => serverValue);
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    // 서버는 온라인이라고 가정한다
    () => true,
  );
}
