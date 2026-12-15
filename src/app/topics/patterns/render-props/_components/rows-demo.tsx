"use client";

import { memo, useCallback, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Term } from "@/components/term";
import { METRIC } from "./metrics";

type Variant = "inline" | "callback" | "component";

interface Item {
  id: number;
  name: string;
}

const ROWS: Item[] = Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `상품 ${i + 1}` }));

const VARIANT_LABEL: Record<Variant, string> = {
  inline: "인라인 render 함수",
  callback: "useCallback으로 고정",
  component: "rowComponent={Row}",
};

// 마지막 클릭에서 다시 렌더된 행 수 (effect·이벤트 핸들러에서만 변경)
const counters: Record<Variant, number> = { inline: 0, callback: 0, component: 0 };

function resetCounters() {
  counters.inline = 0;
  counters.callback = 0;
  counters.component = 0;
}

/** 행 하나. 렌더될 때마다 변형별 카운터를 올린다. */
function RowShell({ variant, children }: { variant: Variant; children: ReactNode }) {
  useEffect(() => {
    counters[variant] += 1;
  });
  return <li className="border-b border-neutral-100 px-2 py-0.5 text-xs dark:border-neutral-900">{children}</li>;
}

/** render 함수를 props로 받는 목록. memo로 감싸 props가 같으면 건너뛴다. */
const RenderList = memo(function RenderList({
  variant,
  renderRow,
}: {
  variant: Variant;
  renderRow: (item: Item) => ReactNode;
}) {
  return (
    <ul className="h-24 overflow-auto rounded border border-neutral-200 dark:border-neutral-800">
      {ROWS.map((item) => (
        <RowShell key={item.id} variant={variant}>
          {renderRow(item)}
        </RowShell>
      ))}
    </ul>
  );
});

/** 행 컴포넌트를 props로 받는 목록. */
const ComponentList = memo(function ComponentList({
  variant,
  rowComponent: Row,
}: {
  variant: Variant;
  rowComponent: ComponentType<{ item: Item }>;
}) {
  return (
    <ul className="h-24 overflow-auto rounded border border-neutral-200 dark:border-neutral-800">
      {ROWS.map((item) => (
        <RowShell key={item.id} variant={variant}>
          <Row item={item} />
        </RowShell>
      ))}
    </ul>
  );
});

// 모듈 최상위에 있으므로 렌더마다 새로 만들어지지 않는다 (참조가 고정이다)
function Row({ item }: { item: Item }) {
  return <span>{item.name}</span>;
}

function Panel({ variant, count }: { variant: Variant; count: number }) {
  // 안정화: 의존성이 없으므로 한 번만 만들어진다
  const stableRender = useCallback((item: Item) => <span>{item.name}</span>, []);

  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      {variant === "inline" && (
        // 부모가 렌더될 때마다 새 함수가 만들어진다 → memo가 props 변경으로 본다
        <RenderList variant="inline" renderRow={(item) => <span>{item.name}</span>} />
      )}
      {variant === "callback" && <RenderList variant="callback" renderRow={stableRender} />}
      {variant === "component" && <ComponentList variant="component" rowComponent={Row} />}
      <p className="text-xs text-neutral-500">카운터: {count}</p>
      <Readout variant={variant} />
    </div>
  );
}

/** 지표 읽기 전용 컴포넌트. 폴링 state를 이 안에 가둬 목록이 함께 렌더되지 않게 한다. */
function Readout({ variant }: { variant: Variant }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setValue(counters[variant]), 200);
    return () => clearInterval(timer);
  }, [variant]);
  return (
    <p className="text-xs text-neutral-500">
      <Term description={METRIC.rowRenders.description}>{METRIC.rowRenders.name}</Term> (마지막 클릭):{" "}
      <span
        data-stat={`rows-${variant}`}
        className={`font-mono tabular-nums ${value > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}
      >
        {value}
      </span>
    </p>
  );
}

/** 관련 없는 카운터를 올릴 때 1,000행이 다시 렌더되는지 변형별로 비교한다 */
export function RowsDemo({ variants }: { variants: Variant[] }) {
  const [count, setCount] = useState(0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {variants.map((variant) => (
          <button
            key={variant}
            type="button"
            data-action={`count-${variant}`}
            onClick={() => {
              // 이번 클릭에서 다시 렌더된 행만 세도록 초기화한다
              resetCounters();
              setCount((c) => c + 1);
            }}
            className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
          >
            카운터 +1 ({VARIANT_LABEL[variant]})
          </button>
        ))}
        <span className="text-neutral-500">목록 데이터는 바뀌지 않는다</span>
      </div>
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-3" : ""}`}>
        {variants.map((variant) => (
          <Panel key={variant} variant={variant} count={count} />
        ))}
      </div>
    </div>
  );
}
