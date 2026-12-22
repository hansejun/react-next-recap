"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useState, type CSSProperties } from "react";
import { DEMO_TONE, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC, VARIANT_LABEL, type Variant } from "./metrics";

interface Product {
  id: number;
  name: string;
  price: number;
}

// 상품 1,000개 (모듈 로드 시 한 번만 만든다)
const PRODUCTS: Product[] = Array.from({ length: 1000 }, (_, i) => ({
  id: i + 1,
  name: `상품 ${i + 1}`,
  price: ((i % 90) + 10) * 100,
}));

// 변형별 카운터 (이벤트 핸들러·effect에서만 변경한다)
const counters: Record<Variant, { rowRenders: number; processMs: number | null; inputAt: number | null }> = {
  none: { rowRenders: 0, processMs: null, inputAt: null },
  badMemo: { rowRenders: 0, processMs: null, inputAt: null },
  goodMemo: { rowRenders: 0, processMs: null, inputAt: null },
  structure: { rowRenders: 0, processMs: null, inputAt: null },
};

/** 행 하나의 렌더 비용을 흉내 내는 계산 (약 0.02~0.05ms) */
function heavyScore() {
  let sum = 0;
  for (let i = 0; i < 30000; i++) sum += Math.sqrt(i);
  return Math.round(sum);
}

interface RowProps {
  product: Product;
  variant: Variant;
  selected: boolean;
  style?: CSSProperties;
  onSelect: (id: number) => void;
}

/** 상품 행. 렌더될 때마다 비용이 들고, 렌더 횟수를 센다. */
function Row({ product, variant, selected, style, onSelect }: RowProps) {
  const score = heavyScore();

  // 화면에 반영된 렌더를 센다 (memo가 건너뛴 행은 effect도 실행되지 않는다)
  useEffect(() => {
    counters[variant].rowRenders += 1;
  });

  return (
    <li
      data-score={score}
      style={style}
      onClick={() => onSelect(product.id)}
      className={`flex cursor-pointer justify-between px-3 py-1 text-xs ${
        selected ? "bg-sky-50 dark:bg-sky-950/40" : "hover:bg-neutral-50 dark:hover:bg-neutral-900"
      }`}
    >
      <span>{product.name}</span>
      <span className="font-mono text-neutral-600 dark:text-neutral-400">{product.price.toLocaleString()}원</span>
    </li>
  );
}

const MemoRow = memo(Row);

// 안정된 참조: 렌더 밖에서 한 번만 만든다
const ROW_STYLE: CSSProperties = { opacity: 1 };

/** 입력 시점부터 커밋까지의 시간을 잰다. state를 가진 컴포넌트에서 호출한다. */
function useCommitTimer(variant: Variant) {
  useLayoutEffect(() => {
    const counter = counters[variant];
    if (counter.inputAt !== null) {
      counter.processMs = performance.now() - counter.inputAt;
      counter.inputAt = null;
    }
  });
}

/** 마운트가 끝난 뒤 카운터를 비운다. 부모 effect는 자식 effect 뒤에 실행되므로 첫 렌더 횟수가 지워진다. */
function useResetOnMount(variant: Variant) {
  useEffect(() => {
    counters[variant] = { rowRenders: 0, processMs: null, inputAt: null };
  }, [variant]);
}

function NoteField({ variant, value, onChange }: { variant: Variant; value: string; onChange: (v: string) => void }) {
  return (
    <input
      data-action={`input-${variant}`}
      value={value}
      onChange={(e) => {
        counters[variant].rowRenders = 0;
        counters[variant].inputAt = e.timeStamp;
        onChange(e.target.value);
      }}
      placeholder="여기에 글자를 입력 (목록과 무관한 메모)"
      aria-label="메모 입력"
      className="h-9 w-full rounded-md border-2 border-foreground bg-transparent px-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    />
  );
}

function RowList({ children }: { children: React.ReactNode }) {
  return (
    <ul className="h-48 divide-y divide-neutral-100 overflow-y-auto rounded border border-neutral-200 dark:divide-neutral-900 dark:border-neutral-800">
      {children}
    </ul>
  );
}

// (a) memo 없음: 부모가 렌더되면 1,000행 전부 렌더된다
function NoMemoList() {
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  useCommitTimer("none");
  useResetOnMount("none");
  return (
    <div className="space-y-2">
      <NoteField variant="none" value={note} onChange={setNote} />
      <RowList>
        {PRODUCTS.map((p) => (
          <Row key={p.id} variant="none" product={p} selected={p.id === selected} onSelect={(id) => setSelected(id)} />
        ))}
      </RowList>
    </div>
  );
}

// (b) 잘못된 메모: memo로 감쌌지만 매 렌더 새 style 객체와 새 함수를 넘긴다
function BadMemoList() {
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  useCommitTimer("badMemo");
  useResetOnMount("badMemo");
  return (
    <div className="space-y-2">
      <NoteField variant="badMemo" value={note} onChange={setNote} />
      <RowList>
        {PRODUCTS.map((p) => (
          <MemoRow
            key={p.id}
            variant="badMemo"
            product={p}
            selected={p.id === selected}
            style={{ opacity: 1 }}
            onSelect={(id) => setSelected(id)}
          />
        ))}
      </RowList>
    </div>
  );
}

// (c) 올바른 메모: memo + 안정된 props
function GoodMemoList() {
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const handleSelect = useCallback((id: number) => setSelected(id), []);
  useCommitTimer("goodMemo");
  useResetOnMount("goodMemo");
  return (
    <div className="space-y-2">
      <NoteField variant="goodMemo" value={note} onChange={setNote} />
      <RowList>
        {PRODUCTS.map((p) => (
          <MemoRow
            key={p.id}
            variant="goodMemo"
            product={p}
            selected={p.id === selected}
            style={ROW_STYLE}
            onSelect={handleSelect}
          />
        ))}
      </RowList>
    </div>
  );
}

/** (d) 입력 state를 자기 컴포넌트로 내린다. 목록의 부모는 note가 바뀌어도 렌더되지 않는다. */
function NoteInput() {
  const [note, setNote] = useState("");
  useCommitTimer("structure");
  return <NoteField variant="structure" value={note} onChange={setNote} />;
}

function StructureList() {
  const [selected, setSelected] = useState<number | null>(null);
  useResetOnMount("structure");
  return (
    <div className="space-y-2">
      <NoteInput />
      <RowList>
        {PRODUCTS.map((p) => (
          <Row
            key={p.id}
            variant="structure"
            product={p}
            selected={p.id === selected}
            onSelect={(id) => setSelected(id)}
          />
        ))}
      </RowList>
    </div>
  );
}

const LIST: Record<Variant, () => React.JSX.Element> = {
  none: NoMemoList,
  badMemo: BadMemoList,
  goodMemo: GoodMemoList,
  structure: StructureList,
};

/** 지표 표시. 250ms마다 갱신하는 state를 여기에만 두어, 갱신이 목록을 다시 렌더하지 않게 한다. */
function VariantStats({ variant }: { variant: Variant }) {
  const [values, setValues] = useState<{ rowRenders: number; processMs: number | null }>({
    rowRenders: 0,
    processMs: null,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const { rowRenders, processMs } = counters[variant];
      setValues({ rowRenders, processMs });
    }, 250);
    return () => clearInterval(timer);
  }, [variant]);

  const typed = values.processMs !== null;
  return (
    <div className="space-y-3">
      <DemoResult className="min-h-[7rem]">
        {!typed ? (
          <p>입력란에 글자를 하나 입력하면, 그 한 글자 때문에 행이 몇 개 다시 렌더되는지 여기에 알려 줍니다.</p>
        ) : values.rowRenders > 0 ? (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>목록이 다시 렌더됨</span>
            마지막 입력으로 행 {values.rowRenders.toLocaleString()}개가 다시 렌더됐고, 화면에 반영되기까지{" "}
            {values.processMs?.toFixed(1)}ms가 걸렸습니다.
          </p>
        ) : (
          <p>
            <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>행은 그대로</span>
            마지막 입력에 행이 하나도 다시 렌더되지 않았고, 화면에 반영되기까지 {values.processMs?.toFixed(1)}ms가 걸렸습니다.
          </p>
        )}
      </DemoResult>
      <dl className="grid grid-cols-2 gap-2">
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.rowRenders.description}>{METRIC.rowRenders.name}</Term>
          </dt>
          <dd
            data-stat={`rowRenders-${variant}`}
            className={`font-mono text-base font-semibold tabular-nums ${values.rowRenders > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {values.rowRenders}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.processTime.description}>{METRIC.processTime.name}</Term>
          </dt>
          <dd data-stat={`processTime-${variant}`} className="font-mono text-base font-semibold tabular-nums">
            {values.processMs === null ? "-" : `${values.processMs.toFixed(1)}ms`}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function VariantPanel({ variant }: { variant: Variant }) {
  const List = LIST[variant];
  return (
    <div className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
      <p className="text-sm font-semibold">{VARIANT_LABEL[variant]}</p>
      <List />
      <VariantStats variant={variant} />
    </div>
  );
}

/** 입력란에 글자를 입력해 보며 변형별로 행이 몇 번 다시 렌더되는지 비교한다 */
export function MemoDemo({ variants }: { variants: Variant[] }) {
  return (
    <LiveDemo
      title="글자 한 개가 목록에 미치는 영향"
      task="입력란에 글자를 입력해 보세요. 입력란은 목록과 상관없는데 행이 다시 렌더되는지 각 패널 아래에서 확인하세요. 행을 클릭하면 선택 표시가 바뀝니다."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {variants.map((variant) => (
          <VariantPanel key={variant} variant={variant} />
        ))}
      </div>
    </LiveDemo>
  );
}
