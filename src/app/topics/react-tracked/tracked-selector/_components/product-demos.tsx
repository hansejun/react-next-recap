"use client";

import { createTrackedSelector } from "react-tracked";
import { create } from "zustand";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import {
  createRenderLog,
  RenderCard,
  RenderResetButton,
  RenderResult,
  useRenderCount,
  type RenderLog,
} from "@/components/render-count";

type Product = { name: string; quantity: number; showQuantity: boolean };

const createProductStore = () => create<Product>()(() => ({ name: "머그컵", quantity: 1, showQuantity: false }));

// 데모끼리 값이 섞이지 않게 스토어를 따로 만든다
const usePlainStore = createProductStore();
const useProductStore = createProductStore();
const useTrackedProduct = createTrackedSelector<Product>(useProductStore);

const plainLog = createRenderLog<"plain">(["plain"], "plain");
const compareLog = createRenderLog<"condition" | "tracked">(["condition", "tracked"], "compare");

const describe = (name: string, quantity: number | null) =>
  quantity === null ? `${name} · 수량 숨김` : `${name} · ${quantity}개`;

function Controls({ log, store }: { log: Pick<RenderLog, "name" | "mark">; store: typeof usePlainStore }) {
  const run = (label: string, update: (state: Product) => Partial<Product>) => {
    log.mark(label);
    store.setState(update);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <DemoButton
        variant="primary"
        data-action={`${log.name}-quantity`}
        onClick={() => run("수량을 1 늘렸습니다", (s) => ({ quantity: s.quantity + 1 }))}
      >
        수량 +1
      </DemoButton>
      <DemoButton
        data-action={`${log.name}-toggle`}
        onClick={() => run("수량 표시를 전환했습니다", (s) => ({ showQuantity: !s.showQuantity }))}
      >
        수량 표시 전환
      </DemoButton>
      <DemoButton
        data-action={`${log.name}-rename`}
        onClick={() => run("상품 이름을 바꿨습니다", (s) => ({ name: s.name === "머그컵" ? "텀블러" : "머그컵" }))}
      >
        상품 이름 바꾸기
      </DemoButton>
    </div>
  );
}

const value = (text: string) => <span className="font-sans text-base">{text}</span>;

/* 값마다 selector를 하나씩 쓴다 */
function PlainCard() {
  const name = usePlainStore((s) => s.name);
  const showQuantity = usePlainStore((s) => s.showQuantity);
  const quantity = usePlainStore((s) => s.quantity);
  const text = describe(name, showQuantity ? quantity : null);
  useRenderCount(plainLog, "plain", text);
  return <RenderCard log={plainLog} id="plain" title="값마다 selector" value={value(text)} />;
}

export function PlainSelectorDemo() {
  return (
    <LiveDemo
      title="값마다 selector를 쓰는 카드"
      task="수량이 숨겨진 상태에서 수량 +1을 누르고, 카드가 렌더되는지 보세요."
      action={<RenderResetButton log={plainLog} />}
    >
      <Controls log={plainLog} store={usePlainStore} />
      <PlainCard />
      <RenderResult log={plainLog} idle="수량 +1을 누르면 결과가 여기에 나옵니다." />
    </LiveDemo>
  );
}

/* 조건을 selector 안에 적는다 */
function ConditionCard() {
  const name = useProductStore((s) => s.name);
  const quantity = useProductStore((s) => (s.showQuantity ? s.quantity : null));
  const text = describe(name, quantity);
  useRenderCount(compareLog, "condition", text);
  return <RenderCard log={compareLog} id="condition" title="조건을 넣은 selector" value={value(text)} />;
}

/* 읽은 속성을 자동으로 기록한다 */
function TrackedCard() {
  const product = useTrackedProduct();
  const text = describe(product.name, product.showQuantity ? product.quantity : null);
  useRenderCount(compareLog, "tracked", text);
  return <RenderCard log={compareLog} id="tracked" title="createTrackedSelector" value={value(text)} />;
}

export function TrackedSelectorDemo() {
  return (
    <LiveDemo
      title="조건 selector와 createTrackedSelector"
      task="수량 +1을 누른 다음, 수량 표시를 전환하고 다시 +1을 누르세요."
      action={<RenderResetButton log={compareLog} />}
    >
      <Controls log={compareLog} store={useProductStore} />
      <div className="grid gap-3 sm:grid-cols-2">
        <ConditionCard />
        <TrackedCard />
      </div>
      <RenderResult log={compareLog} idle="수량 +1을 누르면 두 카드의 결과가 여기에 나옵니다." />
    </LiveDemo>
  );
}
