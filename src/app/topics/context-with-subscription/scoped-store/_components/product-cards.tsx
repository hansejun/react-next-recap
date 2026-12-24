"use client";

import { DemoButton } from "@/components/live-demo";
import { RenderCard, useRenderCount, type RenderLog } from "@/components/render-count";
import type { ProductState } from "./product-store";

export type Side = "a" | "b";
export type CardId = `${Side}-quantity` | `${Side}-color`;

export const INITIAL_PRODUCT: ProductState = { quantity: 1, color: "검정" };
export const nextColor = (color: string) => (color === "검정" ? "흰색" : "검정");

export const selectQuantity = (state: ProductState) => state.quantity;
export const selectColor = (state: ProductState) => state.color;

// 화면만 담당한다. 값을 어느 스토어에서 읽는지는 부르는 쪽이 정한다

export function QuantityView({
  log,
  side,
  quantity,
  onAdd,
  primary,
}: {
  log: RenderLog<CardId>;
  side: Side;
  quantity: number;
  onAdd: () => void;
  primary?: boolean;
}) {
  const id = `${side}-quantity` as const;
  useRenderCount(log, id, String(quantity));

  return (
    <RenderCard log={log} id={id} title="수량" value={quantity}>
      <DemoButton
        variant={primary ? "primary" : "outline"}
        data-action={`${log.name}-add-${side}`}
        onClick={() => {
          log.mark(`상품 ${side.toUpperCase()}의 수량을 늘렸습니다`);
          onAdd();
        }}
      >
        +1
      </DemoButton>
    </RenderCard>
  );
}

export function ColorView({
  log,
  side,
  color,
  onToggle,
}: {
  log: RenderLog<CardId>;
  side: Side;
  color: string;
  onToggle: () => void;
}) {
  const id = `${side}-color` as const;
  useRenderCount(log, id, color);

  return (
    <RenderCard log={log} id={id} title="색상" value={color}>
      <DemoButton
        data-action={`${log.name}-color-${side}`}
        onClick={() => {
          log.mark(`상품 ${side.toUpperCase()}의 색상을 바꿨습니다`);
          onToggle();
        }}
      >
        색 바꾸기
      </DemoButton>
    </RenderCard>
  );
}

export function ProductPanel({ side, children }: { side: Side; children: React.ReactNode }) {
  return (
    <section className="min-w-0 space-y-2">
      <p className="text-sm font-semibold">상품 {side.toUpperCase()}</p>
      <div className="grid gap-2">{children}</div>
    </section>
  );
}
