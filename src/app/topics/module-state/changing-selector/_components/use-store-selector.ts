"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Store } from "../../_components/create-store";

/** useState와 useEffect로 만든 구현. selector가 바뀐 첫 렌더는 이전 값을 돌려준다. */
export function useStoreSelectorWithEffect<T extends object, S>(
  store: Store<T>,
  selector: (state: T) => S,
) {
  // 처음 마운트할 때의 selector 결과만 초깃값이 된다
  const [value, setValue] = useState(() => selector(store.getState()));

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setValue(selector(store.getState())));
    // 새 selector의 결과는 여기, 커밋이 끝난 뒤에야 state에 들어간다
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 문제를 보여 주는 구현이다
    setValue(selector(store.getState()));
    return unsubscribe;
  }, [store, selector]);

  return value;
}

/** 렌더 중에 지금의 selector로 스토어를 읽는다. */
export function useStoreSelector<T extends object, S>(
  store: Store<T>,
  selector: (state: T) => S,
) {
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
