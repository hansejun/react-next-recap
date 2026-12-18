import { useSyncExternalStore } from "react";

export interface Store<T> {
  getState: () => T;
  setState: (update: Partial<T> | ((state: T) => Partial<T>)) => void;
  subscribe: (listener: () => void) => () => void;
}

/** 스토어: 상태 하나와 리스너 Set만 가진다. React와 무관하다. */
export function createStore<T extends object>(initialState: T): Store<T> {
  let state = initialState; // 현재 상태. 직접 고치지 않고 setState가 새 객체로 바꾼다
  const listeners = new Set<() => void>(); // 구독한 리스너 목록

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setState(update) {
      const patch = typeof update === "function" ? update(state) : update;
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
  };
}

/** selector가 고른 값을 구독한다. 그 값이 바뀔 때만 이 컴포넌트가 다시 렌더된다. */
export function useStore<T extends object, S>(store: Store<T>, selector: (state: T) => S): S {
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
