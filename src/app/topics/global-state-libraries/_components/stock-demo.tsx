"use client";

import { atom, createStore, useAtomValue } from "jotai";
import { proxy, useSnapshot } from "valtio";
import { create } from "zustand";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResetButton, RenderResult, useRenderCount } from "@/components/render-count";

type CardId = "selector" | "tracking" | "atom";

const NAMES: Record<CardId, string> = {
  selector: "selector",
  tracking: "속성 접근 추적",
  atom: "파생 atom",
};

const log = createRenderLog<CardId>(["selector", "tracking", "atom"]);

// 같은 재고 수량을 세 라이브러리의 스토어에 하나씩 담는다
const INITIAL_STOCK = 12;
const useStockStore = create(() => ({ stock: INITIAL_STOCK }));
const stockState = proxy({ stock: INITIAL_STOCK });
const stockAtom = atom(INITIAL_STOCK);
const isLowAtom = atom((get) => get(stockAtom) < 10);
const jotaiStore = createStore();

function changeStock(label: string, amount: number) {
  const next = useStockStore.getState().stock + amount;
  log.mark(label);
  useStockStore.setState({ stock: next });
  stockState.stock = next;
  jotaiStore.set(stockAtom, next);
}

const judge = (isLow: boolean) => (isLow ? "10개 미만" : "10개 이상");

function SelectorCard() {
  const isLow = useStockStore((state) => state.stock < 10);
  useRenderCount(log, "selector", judge(isLow));
  return <RenderCard log={log} id="selector" title="selector (Zustand)" value={judge(isLow)} />;
}

function TrackingCard() {
  const snap = useSnapshot(stockState);
  const isLow = snap.stock < 10;
  useRenderCount(log, "tracking", judge(isLow));
  return <RenderCard log={log} id="tracking" title="속성 접근 추적 (Valtio)" value={judge(isLow)} />;
}

function AtomCard() {
  const isLow = useAtomValue(isLowAtom, { store: jotaiStore });
  useRenderCount(log, "atom", judge(isLow));
  return <RenderCard log={log} id="atom" title="파생 atom (Jotai)" value={judge(isLow)} />;
}

// 수량 숫자를 보여 주는 조작부. 렌더 횟수를 세는 대상이 아니다
function StockControl() {
  const stock = useStockStore((state) => state.stock);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="mr-auto text-sm">
        재고 수량{" "}
        <span className="font-mono text-2xl font-semibold tabular-nums" data-stat="stock">
          {stock}
        </span>
        개
      </p>
      <DemoButton variant="primary" data-action="sell" disabled={stock <= 0} onClick={() => changeStock("1개 팔기", -1)}>
        1개 팔기
      </DemoButton>
      <DemoButton data-action="restock" onClick={() => changeStock("5개 입고", 5)}>
        5개 입고
      </DemoButton>
    </div>
  );
}

export function StockDemo() {
  return (
    <LiveDemo
      title="“재고가 10개 미만인가”만 보여 주는 카드 셋"
      task="1개 팔기를 누르며 어느 카드가 다시 렌더되는지 보세요. 수량이 10개 아래로 내려가는 클릭에서 판정이 바뀝니다."
      action={<RenderResetButton log={log} />}
    >
      <StockControl />
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectorCard />
        <TrackingCard />
        <AtomCard />
      </div>
      <RenderResult log={log} idle="1개 팔기 버튼을 눌러 보세요.">
        {({ label, rendered, changed }) => (
          <>
            <span className="font-semibold">{label}.</span>{" "}
            {changed.length > 0 ? "판정이 바뀌었습니다." : "판정은 그대로입니다."}{" "}
            {rendered.length > 0
              ? `렌더된 카드는 ${rendered.map((id) => NAMES[id]).join(", ")}입니다.`
              : "렌더된 카드는 없습니다."}
          </>
        )}
      </RenderResult>
    </LiveDemo>
  );
}
