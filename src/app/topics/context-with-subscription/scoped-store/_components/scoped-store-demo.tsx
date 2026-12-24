"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderResult } from "@/components/render-count";
import {
  ColorView,
  INITIAL_PRODUCT,
  nextColor,
  ProductPanel,
  QuantityView,
  selectColor,
  selectQuantity,
  type CardId,
  type Side,
} from "./product-cards";
import { ProductStoreProvider, useProductSelector, useSetProductState } from "./product-store";

const log = createRenderLog<CardId>(["a-quantity", "a-color", "b-quantity", "b-color"], "scoped");

function Quantity({ side }: { side: Side }) {
  const quantity = useProductSelector(selectQuantity);
  const setState = useSetProductState();
  return (
    <QuantityView
      log={log}
      side={side}
      quantity={quantity}
      primary={side === "a"}
      onAdd={() => setState((prev) => ({ ...prev, quantity: prev.quantity + 1 }))}
    />
  );
}

function Color({ side }: { side: Side }) {
  const color = useProductSelector(selectColor);
  const setState = useSetProductState();
  return (
    <ColorView
      log={log}
      side={side}
      color={color}
      onToggle={() => setState((prev) => ({ ...prev, color: nextColor(prev.color) }))}
    />
  );
}

export function ScopedStoreDemo() {
  // key가 바뀌면 Provider가 새로 마운트되어 스토어도 새로 만들어진다
  const [version, setVersion] = useState(0);

  return (
    <LiveDemo
      title="패널마다 StoreProvider로 감싼 경우"
      task="같은 버튼을 누르고, 어느 카드만 다시 렌더되는지 보세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="scoped-reset"
          onClick={() => {
            setVersion((v) => v + 1);
            // 새로 마운트된 카드가 기록된 뒤에 횟수를 비운다
            setTimeout(log.reset);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div key={version} className="grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((side) => (
          <ProductStoreProvider key={side} initialState={INITIAL_PRODUCT}>
            <ProductPanel side={side}>
              <Quantity side={side} />
              <Color side={side} />
            </ProductPanel>
          </ProductStoreProvider>
        ))}
      </div>
      <RenderResult log={log} idle="상품 A의 +1을 누르면 어느 카드가 바뀌었는지 여기에 적힙니다." />
    </LiveDemo>
  );
}
