"use client";

import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderResult } from "@/components/render-count";
import { createStore } from "./create-store";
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
import { useStoreSelector } from "./use-store-selector";

// 모듈에 하나뿐인 스토어. 어느 패널이 읽어도 같은 값이다
const productStore = createStore(INITIAL_PRODUCT);
const log = createRenderLog<CardId>(["a-quantity", "a-color", "b-quantity", "b-color"], "shared");

function Quantity({ side }: { side: Side }) {
  const quantity = useStoreSelector(productStore, selectQuantity);
  return (
    <QuantityView
      log={log}
      side={side}
      quantity={quantity}
      primary={side === "a"}
      onAdd={() => productStore.setState((prev) => ({ ...prev, quantity: prev.quantity + 1 }))}
    />
  );
}

function Color({ side }: { side: Side }) {
  const color = useStoreSelector(productStore, selectColor);
  return (
    <ColorView
      log={log}
      side={side}
      color={color}
      onToggle={() => productStore.setState((prev) => ({ ...prev, color: nextColor(prev.color) }))}
    />
  );
}

export function SharedStoreDemo() {
  return (
    <LiveDemo
      title="모듈 스토어 하나를 두 패널이 함께 쓰는 경우"
      task="상품 A의 +1을 누르고, 상품 B의 수량이 어떻게 되는지 보세요."
      action={
        <DemoButton
          variant="quiet"
          data-action="shared-reset"
          onClick={() => {
            productStore.setState(INITIAL_PRODUCT);
            // 바뀐 값이 화면에 반영된 뒤에 횟수를 비운다
            setTimeout(log.reset);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((side) => (
          <ProductPanel key={side} side={side}>
            <Quantity side={side} />
            <Color side={side} />
          </ProductPanel>
        ))}
      </div>
      <RenderResult log={log} idle="상품 A의 +1을 누르면 어느 카드가 바뀌었는지 여기에 적힙니다." />
    </LiveDemo>
  );
}
