"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Term } from "@/components/term";
import { getTotal, useCart } from "./cart-reducer";
import { METRIC } from "./metrics";

export type Variant = "bad" | "good";

const VARIANT_LABEL: Record<Variant, string> = {
  bad: "각자 state + useEffect로 동기화",
  good: "공통 부모로 올린 단일 state (useCart)",
};

const PRICE = 12000;

// 변형별 카운터 (effect·이벤트 핸들러에서만 변경)
const counters: Record<Variant, { armed: boolean; inCommit: boolean; clicks: number; commits: number; mismatched: number }> = {
  bad: { armed: false, inCommit: false, clicks: 0, commits: 0, mismatched: 0 },
  good: { armed: false, inCommit: false, clicks: 0, commits: 0, mismatched: 0 },
};

/**
 * 커밋을 센다. 한 커밋의 layout effect들은 모두 passive effect보다 먼저 실행되므로,
 * 커밋의 첫 layout effect에서만 세고 passive effect에서 표시를 지운다.
 * 이때 DOM은 이미 갱신되어 있으므로 두 영역의 수량을 비교할 수 있다.
 */
function useCommitTracker(variant: Variant) {
  useLayoutEffect(() => {
    const counter = counters[variant];
    if (!counter.armed || counter.inCommit) return;
    counter.inCommit = true;
    counter.commits += 1;
    const picker = document.querySelector(`[data-qty-view="picker-${variant}"]`)?.textContent;
    const summary = document.querySelector(`[data-qty-view="summary-${variant}"]`)?.textContent;
    if (picker !== summary) counter.mismatched += 1;
  });
  useEffect(() => {
    counters[variant].inCommit = false;
  });
}

const stepButton =
  "rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-700 dark:hover:bg-neutral-900";

/** 수량 +/- 버튼. 첫 클릭부터 지표를 센다 */
function QuantityStepper({ variant, qty, onChange }: { variant: Variant; qty: number; onChange: (next: number) => void }) {
  const change = (next: number) => {
    counters[variant].armed = true;
    counters[variant].clicks += 1;
    onChange(next);
  };
  return (
    <div className="flex items-center gap-2 text-sm">
      <button type="button" disabled={qty <= 1} onClick={() => change(qty - 1)} className={stepButton}>
        −
      </button>
      <span data-qty-view={`picker-${variant}`} className="w-6 text-center font-mono tabular-nums">
        {qty}
      </span>
      <button type="button" data-action={`qty-plus-${variant}`} onClick={() => change(qty + 1)} className={stepButton}>
        +
      </button>
    </div>
  );
}

function SummaryView({ variant, qty }: { variant: Variant; qty: number }) {
  useCommitTracker(variant);
  return (
    <p className="text-sm">
      주문 요약: <span data-qty-view={`summary-${variant}`}>{qty}</span>개 · {(qty * PRICE).toLocaleString()}원
    </p>
  );
}

/** 나쁜 예 ①: 요약이 props를 자기 state에 복사해 두고 effect로 맞춘다 */
function BadSummary({ qty }: { qty: number }) {
  const [shown, setShown] = useState(qty);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 잘못된 예: props를 state로 복사하고 effect로 동기화한다
    setShown(qty);
  }, [qty]);
  return <SummaryView variant="bad" qty={shown} />;
}

/** 나쁜 예 ②: 선택기가 자기 state를 갖고, 바뀐 값을 effect로 부모에 알린다 */
function BadPicker({ onChange }: { onChange: (qty: number) => void }) {
  const [qty, setQty] = useState(1);
  useCommitTracker("bad");
  useEffect(() => {
    onChange(qty);
  }, [qty, onChange]);
  return <QuantityStepper variant="bad" qty={qty} onChange={setQty} />;
}

function BadCart() {
  const [summaryQty, setSummaryQty] = useState(1);
  return (
    <div className="space-y-2">
      <BadPicker onChange={setSummaryQty} />
      <BadSummary qty={summaryQty} />
    </div>
  );
}

function GoodPicker({ qty, onChange }: { qty: number; onChange: (qty: number) => void }) {
  useCommitTracker("good");
  return <QuantityStepper variant="good" qty={qty} onChange={onChange} />;
}

/** 좋은 예: state를 공통 부모로 올리고 reducer로 전이를 모은다. 두 영역은 같은 값을 props로 받는다 */
function GoodCart() {
  const { state, setQuantity } = useCart();
  const item = state.items[0];
  return (
    <div className="space-y-2">
      <GoodPicker qty={item.quantity} onChange={(next) => setQuantity(item.id, next)} />
      <SummaryView variant="good" qty={item.quantity} />
      <p className="text-xs text-neutral-500">합계 {getTotal(state).toLocaleString()}원</p>
    </div>
  );
}

/** 지표 표시. 250ms마다 갱신하는 state를 여기에만 두어, 갱신이 장바구니를 다시 렌더하지 않게 한다. */
function VariantStats({ variant }: { variant: Variant }) {
  const [values, setValues] = useState({ clicks: 0, commits: 0, mismatched: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const { clicks, commits, mismatched } = counters[variant];
      setValues({ clicks, commits, mismatched });
    }, 250);
    return () => clearInterval(timer);
  }, [variant]);

  const perClick = values.clicks > 0 ? (values.commits / values.clicks).toFixed(1) : "-";

  return (
    <dl className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
      <div>
        <dt className="text-xs text-neutral-500">
          클릭 수 / 커밋 수
        </dt>
        <dd className="font-mono tabular-nums">
          <span data-stat={`clicks-${variant}`}>{values.clicks}</span> /{" "}
          <span data-stat={`commits-${variant}`}>{values.commits}</span>
        </dd>
      </div>
      <div>
        <dt className="text-xs text-neutral-500">
          <Term description={METRIC.commitsPerClick.description}>{METRIC.commitsPerClick.name}</Term>
        </dt>
        <dd data-stat={`per-click-${variant}`} className="font-mono tabular-nums">
          {perClick}
        </dd>
      </div>
      <div>
        <dt className="text-xs text-neutral-500">
          <Term description={METRIC.mismatchedCommits.description}>{METRIC.mismatchedCommits.name}</Term>
        </dt>
        <dd
          data-stat={`mismatched-${variant}`}
          className={`font-mono tabular-nums ${values.mismatched > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
        >
          {values.mismatched}
        </dd>
      </div>
    </dl>
  );
}

function VariantPanel({ variant }: { variant: Variant }) {
  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      <p className="text-xs text-neutral-500">원두 1kg · 12,000원</p>
      {variant === "bad" ? <BadCart /> : <GoodCart />}
      <VariantStats variant={variant} />
    </div>
  );
}

/** 수량 선택기와 주문 요약이 같은 수량을 보여 주는 방식을 비교한다 */
export function CartSyncDemo({ variants }: { variants: Variant[] }) {
  return (
    <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {variants.map((variant) => (
        <VariantPanel key={variant} variant={variant} />
      ))}
    </div>
  );
}
