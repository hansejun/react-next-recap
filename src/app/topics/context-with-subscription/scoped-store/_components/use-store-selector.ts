import { useSyncExternalStore } from "react";
import type { Store } from "./create-store";

/** 스토어에서 selector가 고른 값만 구독한다. 고른 값이 바뀔 때만 다시 렌더한다. */
export function useStoreSelector<T, S>(store: Store<T>, selector: (state: T) => S) {
  const getSnapshot = () => selector(store.getState());
  // 세 번째 인자는 서버 렌더와 hydration에서 쓴다. 같은 초기값으로 만든 스토어라 결과가 같다
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
