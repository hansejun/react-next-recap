import { useEffect, useState, useSyncExternalStore } from "react";
import { createMediaStore, type MediaLike } from "./media-store";

// 시뮬레이터에서 비교하는 세 가지 구독 방식. 모두 같은 값(MediaLike)을 읽는다.

/** 흔한 패턴 1: 초기값을 가정하고, effect에서 실제 값으로 맞춘 뒤 구독한다 */
export function useMediaEffectSync(media: MediaLike) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 이 글이 보여 주려는 bad case: effect에서 실제 값으로 다시 맞춘다
    setMatches(media.matches);
    const onChange = () => setMatches(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [media]);
  return matches;
}

/** 흔한 패턴 2: 렌더 중에 현재 값을 읽어 초기값으로 쓰고, effect에서는 구독만 한다 */
export function useMediaLazyInit(media: MediaLike) {
  const [matches, setMatches] = useState(() => media.matches);
  useEffect(() => {
    const onChange = () => setMatches(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [media]);
  return matches;
}

const stores = new WeakMap<MediaLike, ReturnType<typeof createMediaStore>>();

/** useSyncExternalStore: 같은 media를 쓰는 컴포넌트는 스토어 하나를 공유한다 */
export function useMediaStore(media: MediaLike) {
  let store = stores.get(media);
  if (!store) {
    store = createMediaStore(() => media);
    stores.set(media, store);
  }
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => false);
}
