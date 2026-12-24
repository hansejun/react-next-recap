"use client";

import { useEffect, useState } from "react";
import type { Store } from "./create-store";

/** 학습용 구현. 지금 코드에서는 useSyncExternalStore를 쓴다. */
export function useStore<T extends object>(store: Store<T>) {
  const [state, setState] = useState(() => store.getState());

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setState(store.getState()));
    // 렌더와 구독 사이에 바뀐 값은 알림이 오지 않으므로 한 번 더 읽는다
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 외부 스토어와 한 번 맞추는 호출이다
    setState(store.getState());
    return unsubscribe;
  }, [store]);

  return [state, store.setState] as const;
}
