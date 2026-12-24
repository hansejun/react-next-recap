"use client";

import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createStore } from "../../_components/create-store";
import { createCommitLog, type CommitLog } from "./commit-log";
import { useStoreSelector, useStoreSelectorWithEffect } from "./use-store-selector";

const PRODUCTS = { keyboard: "키보드", mouse: "마우스", monitor: "모니터" };
type ProductId = keyof typeof PRODUCTS;
type Inventory = { stock: Record<ProductId, number> };

const INITIAL: Inventory = { stock: { keyboard: 12, mouse: 30, monitor: 4 } };
const inventory = createStore(INITIAL);

const effectLog = createCommitLog();
const syncLog = createCommitLog();
const EMPTY: ReturnType<CommitLog["getSnapshot"]> = [];

/** 화면에 반영(커밋)된 값을 기록한다 */
function useRecordCommit(log: CommitLog, productId: ProductId, stock: number) {
  useLayoutEffect(() => {
    log.record({ name: PRODUCTS[productId], stock, expected: inventory.getState().stock[productId] });
  });
}

function StockView({ variant, productId, stock }: { variant: string; productId: ProductId; stock: number }) {
  return (
    <p className="rounded-lg border border-neutral-300 p-3 text-sm dark:border-neutral-700">
      <span className="font-medium">{PRODUCTS[productId]}</span> 재고{" "}
      <span className="font-mono text-2xl font-semibold tabular-nums" data-stat={`${variant}-stock`}>
        {stock}
      </span>
      개
    </p>
  );
}

function EffectStockCard({ productId }: { productId: ProductId }) {
  // productId가 바뀌면 selector도 새 함수가 된다
  const selectStock = useCallback((s: Inventory) => s.stock[productId], [productId]);
  const stock = useStoreSelectorWithEffect(inventory, selectStock);
  useRecordCommit(effectLog, productId, stock);
  return <StockView variant="effect" productId={productId} stock={stock} />;
}

function SyncStockCard({ productId }: { productId: ProductId }) {
  const stock = useStoreSelector(inventory, (s) => s.stock[productId]);
  useRecordCommit(syncLog, productId, stock);
  return <StockView variant="sync" productId={productId} stock={stock} />;
}

function CommitList({ variant, log }: { variant: string; log: CommitLog }) {
  const commits = useSyncExternalStore(log.subscribe, log.getSnapshot, () => EMPTY);
  const stale = commits.filter((c) => c.stock !== c.expected);

  return (
    <>
      <ol className="min-h-20 space-y-1 text-sm" aria-label="커밋 기록">
        {commits.map((commit, index) => {
          const ok = commit.stock === commit.expected;
          return (
            <li key={index} data-stat={`${variant}-commit`} className={`rounded px-2 py-1 ${DEMO_TONE[ok ? "good" : "bad"].pill}`}>
              커밋 {index + 1}: {commit.name} 재고 {commit.stock}개 {ok ? "(맞는 값)" : "(이전 상품의 값)"}
            </li>
          );
        })}
      </ol>
      <DemoResult className="min-h-20">
        {commits.length === 0
          ? "다른 상품을 누르면 카드가 커밋한 값이 순서대로 적힙니다."
          : stale.length > 0
            ? `커밋 횟수: ${commits.length}. 첫 커밋은 ${stale[0].name} 이름에 이전 상품의 재고 ${stale[0].stock}개를 담았습니다.`
            : `커밋 횟수: ${commits.length}. 이전 상품의 값이 담긴 커밋은 없습니다.`}
      </DemoResult>
    </>
  );
}

function ProductDemo({ variant, title, log }: { variant: "effect" | "sync"; title: string; log: CommitLog }) {
  const [productId, setProductId] = useState<ProductId>("keyboard");
  const Card = variant === "effect" ? EffectStockCard : SyncStockCard;

  return (
    <LiveDemo title={title} task="마우스를 누르고, 카드가 어떤 값을 차례로 커밋했는지 보세요.">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(PRODUCTS) as ProductId[]).map((id) => (
          <DemoButton
            key={id}
            variant={id === "mouse" ? "primary" : "outline"}
            aria-pressed={id === productId}
            className="aria-pressed:underline aria-pressed:underline-offset-4"
            data-action={`${variant}-${id}`}
            onClick={() => {
              if (id === productId) return;
              log.start();
              setProductId(id);
            }}
          >
            {PRODUCTS[id]}
          </DemoButton>
        ))}
      </div>
      <Card productId={productId} />
      <CommitList variant={variant} log={log} />
    </LiveDemo>
  );
}

export function EffectProductDemo() {
  return <ProductDemo variant="effect" title="useState와 useEffect로 만든 훅" log={effectLog} />;
}

export function SyncProductDemo() {
  return <ProductDemo variant="sync" title="useSyncExternalStore로 만든 훅" log={syncLog} />;
}
