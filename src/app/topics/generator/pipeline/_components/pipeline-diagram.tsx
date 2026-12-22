// 배열 체이닝과 제너레이터 파이프라인의 처리 순서 비교 (정적 도식)

const STAGES = ["parse", "isError", "normalize", "take(10)"];

function Grid({ rows, note }: { rows: { label: string; cells: ("done" | "skip" | "wasted")[] }[]; note: string }) {
  const style = {
    done: "bg-emerald-200 dark:bg-emerald-800",
    wasted: "bg-rose-200 dark:bg-rose-900",
    skip: "bg-neutral-100 dark:bg-neutral-900",
  };
  return (
    <div className="space-y-1.5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-2">
          <span className="w-20 shrink-0 font-mono text-[11px] text-neutral-500">{row.label}</span>
          <div className="flex gap-0.5">
            {row.cells.map((cell, i) => (
              <span key={i} className={`h-3 w-3 rounded-sm ${style[cell]}`} />
            ))}
          </div>
        </div>
      ))}
      <p className="pt-1 text-xs text-neutral-500">{note}</p>
    </div>
  );
}

// 줄 16개 중 3, 7, 12번째가 에러이고 2개가 필요하다고 단순화한 그림
const LINES = 16;
const ERRORS = [3, 7, 12];

const arrayRows = STAGES.map((stage, s) => ({
  label: stage,
  cells: Array.from({ length: LINES }, (_, i): "done" | "skip" | "wasted" => {
    if (s <= 1) return i > 7 ? "wasted" : "done";
    if (s === 2) return ERRORS.includes(i) ? (i > 7 ? "wasted" : "done") : "skip";
    return ERRORS.slice(0, 2).includes(i) ? "done" : "skip";
  }),
}));

const lazyRows = STAGES.map((stage, s) => ({
  label: stage,
  cells: Array.from({ length: LINES }, (_, i): "done" | "skip" | "wasted" => {
    if (i > 7) return "skip";
    if (s <= 1) return "done";
    return ERRORS.includes(i) ? "done" : "skip";
  }),
}));

export function PipelineDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <p className="text-xs text-neutral-500">로그 16줄 중 에러가 3·7·12번째에 있고 첫 에러 2개가 필요하다고 단순화했습니다.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold">배열 체이닝: 단계별로 끝까지</p>
          <Grid rows={arrayRows} note="각 단계가 모든 줄을 처리한 뒤 다음 단계로 넘어갑니다. 2개를 찾은 뒤의 처리는 모두 버려집니다." />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold">제너레이터: 값별로 끝까지</p>
          <Grid rows={lazyRows} note="한 줄이 네 단계를 모두 통과한 뒤 다음 줄을 꺼냅니다. 2개가 모이면 8번째 줄 이후는 읽지 않습니다." />
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-emerald-200 dark:bg-emerald-800" />
          결과에 필요한 처리
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-rose-200 dark:bg-rose-900" />
          했지만 버려진 처리
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-neutral-100 dark:bg-neutral-900" />
          하지 않은 처리
        </span>
      </figcaption>
    </figure>
  );
}
