"use client";

import { memo, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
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
    <ul className="h-24 overflow-auto rounded border border-neutral-300 dark:border-neutral-700">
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
    <ul className="h-24 overflow-auto rounded border border-neutral-300 dark:border-neutral-700">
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

function Panel({ variant, count, onBump }: { variant: Variant; count: number; onBump: () => void }) {
  // 안정화: 의존성이 없으므로 한 번만 만들어진다
  const stableRender = useCallback((item: Item) => <span>{item.name}</span>, []);

  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{VARIANT_LABEL[variant]}</p>
      {variant === "inline" && (
        // 부모가 렌더될 때마다 새 함수가 만들어진다 → memo가 props 변경으로 본다
        <RenderList variant="inline" renderRow={(item) => <span>{item.name}</span>} />
      )}
      {variant === "callback" && <RenderList variant="callback" renderRow={stableRender} />}
      {variant === "component" && <ComponentList variant="component" rowComponent={Row} />}
      <div className="flex items-center gap-3">
        <DemoButton variant="primary" data-action={`count-${variant}`} onClick={onBump}>
          카운터 +1
        </DemoButton>
        <span className="text-sm text-neutral-700 dark:text-neutral-300">
          카운터: <span className="font-mono font-semibold tabular-nums">{count}</span>
        </span>
      </div>
      <Readout variant={variant} bumps={count} />
    </div>
  );
}

/** 지표 읽기 전용 컴포넌트. 폴링 state를 이 안에 가둬 목록이 함께 렌더되지 않게 한다. */
function Readout({ variant, bumps }: { variant: Variant; bumps: number }) {
  const [value, setValue] = useState(0);
  // 폴링이 값을 읽은 시점의 클릭 수. 클릭 직후 폴링 전의 값으로 결과를 단정하지 않기 위해 둔다.
  const [readAt, setReadAt] = useState(0);
  const bumpsRef = useRef(bumps);
  useEffect(() => {
    bumpsRef.current = bumps;
  });
  useEffect(() => {
    const timer = setInterval(() => {
      setValue(counters[variant]);
      setReadAt(bumpsRef.current);
    }, 200);
    return () => clearInterval(timer);
  }, [variant]);

  const settled = bumps === 0 || readAt === bumps;
  return (
    <DemoResult className="min-h-[9.5rem]">
      {bumps === 0 ? (
        <p>카운터 +1을 누르세요. 목록 데이터는 하나도 안 바뀌는데 행이 다시 렌더되는지 여기에 알려 줍니다.</p>
      ) : !settled ? (
        <p>확인하는 중입니다…</p>
      ) : value > 0 ? (
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>불필요한 렌더</span>
          카운터만 올렸는데 행 {value.toLocaleString()}개가 다시 렌더됐습니다.
        </p>
      ) : (
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>건너뜀</span>
          카운터만 올렸을 때 행이 하나도 다시 렌더되지 않았습니다.
        </p>
      )}
      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
        <Term description={METRIC.rowRenders.description}>{METRIC.rowRenders.name}</Term> (마지막 클릭):{" "}
        <span
          data-stat={`rows-${variant}`}
          className={`font-mono font-semibold tabular-nums ${value > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"}`}
        >
          {value}
        </span>
      </p>
    </DemoResult>
  );
}

/** 관련 없는 카운터를 올릴 때 1,000행이 다시 렌더되는지 변형별로 비교한다 */
export function RowsDemo({ variants }: { variants: Variant[] }) {
  const [count, setCount] = useState(0);

  const bump = () => {
    // 이번 클릭에서 다시 렌더된 행만 세도록 초기화한다
    resetCounters();
    setCount((c) => c + 1);
  };

  return (
    <LiveDemo
      title="목록과 무관한 카운터를 올리면"
      task="카운터 +1을 눌러 보세요. 목록 데이터는 하나도 바뀌지 않습니다. 그래도 행이 다시 렌더되는지 각 패널 아래에서 확인하세요."
    >
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-3" : ""}`}>
        {variants.map((variant) => (
          <Panel key={variant} variant={variant} count={count} onBump={bump} />
        ))}
      </div>
    </LiveDemo>
  );
}
