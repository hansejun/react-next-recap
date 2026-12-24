"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { createStore, type Store } from "./create-store";
import { useStoreSelector } from "./use-store-selector";

export interface ProductState {
  quantity: number;
  color: string;
}

// Context에는 상태 값이 아니라 스토어를 담는다. null은 "Provider가 없다"는 표시다
const ProductStoreContext = createContext<Store<ProductState> | null>(null);

export function ProductStoreProvider({
  initialState,
  children,
}: {
  initialState: ProductState;
  children: ReactNode;
}) {
  // 초기화 함수는 처음 렌더할 때만 쓰이므로, 이 Provider는 같은 스토어를 계속 내려 준다
  const [store] = useState(() => createStore(initialState));
  return <ProductStoreContext value={store}>{children}</ProductStoreContext>;
}

function useProductStore() {
  const store = useContext(ProductStoreContext);
  if (store === null) throw new Error("ProductStoreProvider 안에서만 쓸 수 있습니다");
  return store;
}

export function useProductSelector<S>(selector: (state: ProductState) => S) {
  return useStoreSelector(useProductStore(), selector);
}

export function useSetProductState() {
  return useProductStore().setState;
}
