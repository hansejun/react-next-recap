"use client";

import { useReducer, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const PRODUCTS = Array.from({ length: 9 }, (_, index) => ({
  id: index + 1,
  name: `머그컵 ${index + 1}호`,
  sale: index % 4 === 0,
}));
const PAGE_SIZE = 3;

export interface ListState {
  saleOnly: boolean;
  page: number;
}

export type ListAction = { type: "toggleSale" } | { type: "nextPage" } | { type: "reset" };

const INITIAL: ListState = { saleOnly: false, page: 1 };

export function listReducer(state: ListState, action: ListAction): ListState {
  switch (action.type) {
    case "toggleSale":
      return { saleOnly: !state.saleOnly, page: 1 };
    case "nextPage":
      return { ...state, page: state.page + 1 };
    case "reset":
      return INITIAL;
  }
}

function ProductView({
  name,
  title,
  state,
  onToggle,
  onNext,
  onReset,
}: {
  name: string;
  title: string;
  state: ListState;
  onToggle: () => void;
  onNext: () => void;
  onReset: () => void;
}) {
  const filtered = PRODUCTS.filter((product) => !state.saleOnly || product.sale);
  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const shown = filtered.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
  const broken = shown.length === 0;

  return (
    <LiveDemo
      title={title}
      task="'다음 페이지'를 두 번 누른 뒤 '세일 상품만'을 누르세요."
      action={
        <DemoButton variant="quiet" data-action={`${name}-reset`} onClick={onReset}>
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton variant="primary" data-action={`${name}-next`} disabled={state.page >= pageCount} onClick={onNext}>
          다음 페이지
        </DemoButton>
        <DemoButton data-action={`${name}-sale`} aria-pressed={state.saleOnly} onClick={onToggle}>
          {state.saleOnly ? "전체 상품" : "세일 상품만"}
        </DemoButton>
        <span className="text-sm tabular-nums">
          {state.page} / {pageCount}쪽
        </span>
      </div>
      <ul className={`min-h-32 space-y-2 rounded-md border p-3 text-sm ${DEMO_TONE[broken ? "bad" : "neutral"].card}`}>
        {shown.map((product) => (
          <li key={product.id}>
            {product.name}
            {product.sale && <span className="ml-2 text-neutral-600 dark:text-neutral-400">세일</span>}
          </li>
        ))}
        {broken && <li>표시할 상품이 없습니다</li>}
      </ul>
      <DemoResult>
        <span data-stat={`${name}-result`}>
          {broken
            ? `세일 상품은 ${filtered.length}개인데 ${state.page}쪽을 보고 있어 목록이 비었습니다.`
            : state.saleOnly
              ? `세일 상품 ${filtered.length}개를 ${state.page}쪽부터 보여 줍니다.`
              : `전체 상품 ${filtered.length}개 중 ${state.page}쪽입니다.`}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function SeparateDemo() {
  const [saleOnly, setSaleOnly] = useState(false);
  const [page, setPage] = useState(1);
  return (
    <ProductView
      name="separate"
      title="setter를 버튼마다 부르는 경우"
      state={{ saleOnly, page }}
      onToggle={() => setSaleOnly(!saleOnly)} // setPage(1)을 빠뜨렸다
      onNext={() => setPage(page + 1)}
      onReset={() => {
        setSaleOnly(false);
        setPage(1);
      }}
    />
  );
}

export function ReducerDemo() {
  const [state, dispatch] = useReducer(listReducer, INITIAL);
  return (
    <ProductView
      name="reducer"
      title="reducer에 모은 경우"
      state={state}
      onToggle={() => dispatch({ type: "toggleSale" })}
      onNext={() => dispatch({ type: "nextPage" })}
      onReset={() => dispatch({ type: "reset" })}
    />
  );
}
