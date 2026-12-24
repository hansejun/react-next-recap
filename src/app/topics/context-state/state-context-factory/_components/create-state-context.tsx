"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * 상태를 만드는 훅(useValue)을 받아 [Provider, 읽는 훅]을 돌려준다.
 * name은 오류 메시지에 쓴다.
 */
export function createStateContext<Value, State>(useValue: (initialValue?: Value) => State, name: string) {
  // null은 "Provider가 없다"는 표시다
  const StateContext = createContext<State | null>(null);

  function StateProvider({ initialValue, children }: { initialValue?: Value; children?: ReactNode }) {
    const value = useValue(initialValue);
    return <StateContext value={value}>{children}</StateContext>;
  }

  function useContextState() {
    const value = useContext(StateContext);
    if (value === null) throw new Error(`${name}Provider 안에서만 쓸 수 있습니다`);
    return value;
  }

  return [StateProvider, useContextState] as const;
}
