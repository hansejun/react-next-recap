"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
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

/** 수량 +/- 버튼. 첫 클릭부터 지표를 센다 */
function QuantityStepper({ variant, qty, onChange }: { variant: Variant; qty: number; onChange: (next: number) => void }) {
  const change = (next: number) => {
    counters[variant].armed = true;
    counters[variant].clicks += 1;
    onChange(next);
  };
  return (
    <div className="flex items-center gap-2 text-sm">
      <DemoButton disabled={qty <= 1} onClick={() => change(qty - 1)} aria-label="수량 줄이기" className="w-9 justify-center px-0">
        −
      </DemoButton>
      <span data-qty-view={`picker-${variant}`} className="w-8 text-center font-mono text-base font-semibold tabular-nums">
        {qty}
      </span>
      <DemoButton
        variant="primary"
        data-action={`qty-plus-${variant}`}
        onClick={() => change(qty + 1)}
        aria-label="수량 늘리기"
        className="w-9 justify-center px-0"
      >
        +
      </DemoButton>
    </div>
  );
}

function SummaryView({ variant, qty }: { variant: Variant; qty: number }) {
  useCommitTracker(variant);
  return (
    <p className="text-sm">
      <span className="font-semibold">주문 요약(사이드바)</span>: <span data-qty-view={`summary-${variant}`}>{qty}</span>개 · {(qty * PRICE).toLocaleString()}원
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
      <p className="text-xs text-neutral-600 dark:text-neutral-400">수량 선택기(상품 목록)</p>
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
      <p className="text-xs text-neutral-600 dark:text-neutral-400">수량 선택기(상품 목록)</p>
      <GoodPicker qty={item.quantity} onChange={(next) => setQuantity(item.id, next)} />
      <SummaryView variant="good" qty={item.quantity} />
      <p className="text-xs text-neutral-600 dark:text-neutral-400">합계 {getTotal(state).toLocaleString()}원</p>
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

  const broken = values.mismatched > 0 || values.commits > values.clicks;
  return (
    <div className="space-y-3">
      <DemoResult className="min-h-[6.5rem]">
        {values.clicks === 0 ? (
          <p>+를 눌러 보세요. 클릭 한 번에 화면이 몇 번 갱신되는지, 두 영역의 수량이 어긋나는지 여기에 알려 줍니다.</p>
        ) : broken ? (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>여러 번 갱신됨</span>
            클릭 {values.clicks}번에 커밋이 {values.commits}번 일어났고, 그중 {values.mismatched}번은 선택기와 요약의 수량이 서로
            달랐습니다.
          </p>
        ) : (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>한 번에 갱신됨</span>
            클릭 {values.clicks}번에 커밋 {values.commits}번이고, 두 영역의 수량이 어긋난 순간이 없었습니다.
          </p>
        )}
      </DemoResult>
      <dl className="grid grid-cols-3 gap-2">
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">클릭 수 / 커밋 수</dt>
          <dd className="font-mono text-base font-semibold tabular-nums">
            <span data-stat={`clicks-${variant}`}>{values.clicks}</span> /{" "}
            <span data-stat={`commits-${variant}`}>{values.commits}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.commitsPerClick.description}>{METRIC.commitsPerClick.name}</Term>
          </dt>
          <dd data-stat={`per-click-${variant}`} className="font-mono text-base font-semibold tabular-nums">
            {perClick}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.mismatchedCommits.description}>{METRIC.mismatchedCommits.name}</Term>
          </dt>
          <dd
            data-stat={`mismatched-${variant}`}
            className={`font-mono text-base font-semibold tabular-nums ${values.mismatched > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {values.mismatched}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function VariantPanel({ variant }: { variant: Variant }) {
  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{VARIANT_LABEL[variant]}</p>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">원두 1kg · 12,000원</p>
      {variant === "bad" ? <BadCart /> : <GoodCart />}
      <VariantStats variant={variant} />
    </div>
  );
}

/** 수량 선택기와 주문 요약이 같은 수량을 보여 주는 방식을 비교한다 */
export function CartSyncDemo({ variants }: { variants: Variant[] }) {
  return (
    <LiveDemo
      title="수량 선택기와 주문 요약"
      task="+를 눌러 수량을 올려 보세요. 클릭 한 번에 화면이 몇 번 갱신되는지, 선택기와 요약의 수량이 어긋나는지 아래 결과 칸에 표시됩니다."
    >
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <VariantPanel key={variant} variant={variant} />
        ))}
      </div>
    </LiveDemo>
  );
}
