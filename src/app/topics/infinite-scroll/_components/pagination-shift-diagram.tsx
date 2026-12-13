// offset vs cursor: 1페이지를 받은 뒤 새 글이 등록됐을 때 2페이지에 무엇이 오는지 비교한다 (정적 도식)

type CellKind = "received" | "plain" | "fresh" | "duplicate" | "next";

const STYLE: Record<CellKind, string> = {
  received: "bg-neutral-300 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200",
  plain: "border border-neutral-300 text-neutral-500 dark:border-neutral-700",
  fresh: "bg-amber-400 text-neutral-900",
  duplicate: "bg-rose-500 text-white",
  next: "bg-emerald-500 text-white",
};

const LEGEND: { kind: CellKind; label: string }[] = [
  { kind: "received", label: "이미 받은 글" },
  { kind: "fresh", label: "그사이 등록된 새 글" },
  { kind: "duplicate", label: "또 받은 글 (중복)" },
  { kind: "next", label: "새로 받은 글" },
];

interface Cell {
  label: string;
  kind: CellKind;
}

function Row({ title, note, cells }: { title: string; note: string; cells: Cell[] }) {
  return (
    <div className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[11rem_1fr]">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-neutral-500">{note}</p>
      </div>
      <div className="flex gap-1">
        {cells.map((cell, index) => (
          <div
            key={index}
            className={`flex h-8 w-9 items-center justify-center rounded text-xs font-medium ${STYLE[cell.kind]}`}
          >
            {cell.label}
          </div>
        ))}
      </div>
    </div>
  );
}

const cells = (labels: string, kinds: Record<string, CellKind>): Cell[] =>
  labels.split("").map((label) => ({ label, kind: kinds[label] ?? "plain" }));

export function PaginationShiftDiagram() {
  return (
    <figure className="space-y-4 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <Row
        title="① 1페이지 수신"
        note="A, B, C를 받았다"
        cells={cells("ABCDEFG", { A: "received", B: "received", C: "received" })}
      />
      <Row
        title="② 새 글 N 등록"
        note="목록이 한 칸씩 밀린다"
        cells={cells("NABCDEFG", { N: "fresh", A: "received", B: "received", C: "received" })}
      />
      <Row
        title="③ offset=3 요청"
        note="앞에서 3개 건너뜀 → C가 또 온다"
        cells={cells("NABCDEFG", { N: "fresh", A: "received", B: "received", C: "duplicate", D: "next", E: "next" })}
      />
      <Row
        title="③ cursor=C 요청"
        note="C 다음부터 → 밀려도 영향 없음"
        cells={cells("NABCDEFG", { N: "fresh", A: "received", B: "received", C: "received", D: "next", E: "next", F: "next" })}
      />
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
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
