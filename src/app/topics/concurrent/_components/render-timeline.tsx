// 동기 렌더링 vs 동시 렌더링을 메인 스레드 타임라인으로 시각화한다 (정적 도식)

type BlockKind = "input" | "render" | "slice" | "discarded" | "idle" | "paint";

interface Block {
  kind: BlockKind;
  /** 전체 대비 너비 (%) */
  width: number;
  label?: string;
}

const STYLE: Record<BlockKind, string> = {
  input: "bg-sky-500 text-white",
  render: "bg-rose-500 text-white",
  slice: "bg-amber-400 text-neutral-900",
  discarded: "bg-amber-400/30 text-neutral-500 line-through",
  idle: "bg-transparent",
  paint: "bg-emerald-500 text-white",
};

const LEGEND: { kind: BlockKind; label: string }[] = [
  { kind: "input", label: "키 입력 처리 (긴급)" },
  { kind: "render", label: "목록 렌더링 (중단 불가)" },
  { kind: "slice", label: "목록 렌더링 조각 (5ms 단위, 중단 가능)" },
  { kind: "discarded", label: "폐기된 렌더링" },
  { kind: "paint", label: "화면 표시" },
];

// 키 a, b, c를 연달아 입력한 상황
const SYNC: Block[] = [
  { kind: "input", width: 4, label: "a" },
  { kind: "render", width: 28, label: "목록(a) 250ms" },
  { kind: "paint", width: 3 },
  { kind: "input", width: 4, label: "b" },
  { kind: "render", width: 28, label: "목록(ab) 250ms" },
  { kind: "paint", width: 3 },
  { kind: "input", width: 4, label: "c" },
  { kind: "render", width: 26, label: "목록(abc)" },
];

const CONCURRENT: Block[] = [
  { kind: "input", width: 4, label: "a" },
  { kind: "paint", width: 3 },
  { kind: "slice", width: 4 },
  { kind: "slice", width: 4 },
  { kind: "discarded", width: 4 },
  { kind: "input", width: 4, label: "b" },
  { kind: "paint", width: 3 },
  { kind: "discarded", width: 4 },
  { kind: "input", width: 4, label: "c" },
  { kind: "paint", width: 3 },
  { kind: "slice", width: 7, label: "abc" },
  { kind: "slice", width: 7 },
  { kind: "slice", width: 7 },
  { kind: "slice", width: 7 },
  { kind: "slice", width: 7 },
  { kind: "paint", width: 3 },
  { kind: "idle", width: 15 },
];

function Track({ title, note, blocks }: { title: string; note: string; blocks: Block[] }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-neutral-500">{note}</p>
      </div>
      <div className="flex h-9 gap-px overflow-hidden rounded bg-neutral-100 dark:bg-neutral-900">
        {blocks.map((block, index) => (
          <div
            key={index}
            style={{ width: `${block.width}%` }}
            className={`flex items-center justify-center overflow-hidden whitespace-nowrap text-[11px] ${STYLE[block.kind]}`}
          >
            {block.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function RenderTimeline() {
  return (
    <figure className="space-y-6 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <Track
        title="동기 렌더링 (React 17까지의 기본 동작)"
        note="b, c 입력은 앞선 렌더링이 끝날 때까지 대기"
        blocks={SYNC}
      />
      <Track
        title="동시 렌더링 (useDeferredValue / useTransition)"
        note="입력이 오면 렌더링을 멈추고 입력부터 처리"
        blocks={CONCURRENT}
      />
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        <span className="font-medium">메인 스레드 →</span>
        {LEGEND.map((item) => (
          <span key={item.kind} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-sm ${STYLE[item.kind]}`} />
            {item.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
