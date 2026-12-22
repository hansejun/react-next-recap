// 목록 맨 앞에 N을 추가했을 때, key에 따라 React가 이전 항목과 새 항목을 어떻게 짝짓는지 비교한다 (정적 도식)

type CellKind = "same" | "changed" | "created";

const STYLE: Record<CellKind, string> = {
  same: "border-neutral-300 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
  changed: "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200",
  created: "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200",
};

const LEGEND: { kind: CellKind | "state" | "wrong"; label: string }[] = [
  { kind: "same", label: "그대로 둔 항목" },
  { kind: "changed", label: "내용을 바꿔 쓴 항목" },
  { kind: "created", label: "새로 만든 항목" },
  { kind: "state", label: "체크 state (A에 체크함)" },
  { kind: "wrong", label: "다른 항목에 붙은 state" },
];

interface Cell {
  key: string;
  label: string;
  kind: CellKind;
  /** 체크 state가 붙어 있는지. wrong이면 사용자가 체크한 항목이 아니다. */
  state?: "right" | "wrong";
}

function Cells({ title, cells }: { title: string; cells: Cell[] }) {
  return (
    <div className="flex items-center gap-3">
      <p className="w-10 shrink-0 text-xs text-neutral-500">{title}</p>
      <div className="flex gap-1.5">
        {cells.map((cell) => (
          <div key={cell.key} className="w-14 text-center">
            <div className={`relative rounded border py-1.5 text-sm font-medium ${STYLE[cell.kind]}`}>
              {cell.label}
              {cell.state && (
                <span
                  className={`absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-white ${
                    cell.state === "right" ? "bg-sky-500" : "bg-rose-500"
                  }`}
                >
                  ✓
                </span>
              )}
            </div>
            <p className="mt-1 font-mono text-[10px] text-neutral-400">key={cell.key}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Panel({ title, note, before, after }: { title: string; note: string; before: Cell[]; after: Cell[] }) {
  return (
    <div className="space-y-3">
      <p className="font-mono text-sm font-semibold">{title}</p>
      <Cells title="이전" cells={before} />
      <Cells title="이후" cells={after} />
      <p className="text-xs text-neutral-500">{note}</p>
    </div>
  );
}

export function ReconcileDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid gap-8 sm:grid-cols-2">
        <Panel
          title="key={index}"
          note="같은 key끼리 짝지으니 0번은 A→N, 1번은 B→A로 '내용이 바뀐 같은 항목'이 됩니다. 전부 다시 쓰고, 0번에 있던 체크는 N에 남습니다."
          before={[
            { key: "0", label: "A", kind: "same", state: "right" },
            { key: "1", label: "B", kind: "same" },
            { key: "2", label: "C", kind: "same" },
          ]}
          after={[
            { key: "0", label: "N", kind: "changed", state: "wrong" },
            { key: "1", label: "A", kind: "changed" },
            { key: "2", label: "B", kind: "changed" },
            { key: "3", label: "C", kind: "created" },
          ]}
        />
        <Panel
          title="key={todo.id}"
          note="A, B, C는 같은 key로 다시 만나므로 그대로 둡니다. N만 새로 만들고, 체크는 A를 따라갑니다."
          before={[
            { key: "a", label: "A", kind: "same", state: "right" },
            { key: "b", label: "B", kind: "same" },
            { key: "c", label: "C", kind: "same" },
          ]}
          after={[
            { key: "n", label: "N", kind: "created" },
            { key: "a", label: "A", kind: "same", state: "right" },
            { key: "b", label: "B", kind: "same" },
            { key: "c", label: "C", kind: "same" },
          ]}
        />
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        {LEGEND.map((item) => (
          <span key={item.kind} className="flex items-center gap-1.5">
            {item.kind === "state" || item.kind === "wrong" ? (
              <span className={`inline-block h-3 w-3 rounded-full ${item.kind === "state" ? "bg-sky-500" : "bg-rose-500"}`} />
            ) : (
              <span className={`inline-block h-3 w-3 rounded-sm border ${STYLE[item.kind]}`} />
            )}
            {item.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
