// 에러가 컴포넌트 트리를 타고 올라가는 범위를 비교한다 (정적 도식)

type State = "alive" | "removed" | "fallback" | "source";

const STYLE: Record<State, string> = {
  alive: "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200",
  removed: "border-dashed border-rose-300 text-rose-400 line-through dark:border-rose-800 dark:text-rose-500",
  fallback: "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200",
  source: "border-rose-500 bg-rose-500 text-white",
};

const LEGEND: { state: State; label: string }[] = [
  { state: "source", label: "에러가 난 컴포넌트" },
  { state: "removed", label: "함께 사라진 컴포넌트" },
  { state: "fallback", label: "에러 바운더리 (폴백 UI 표시)" },
  { state: "alive", label: "그대로 동작하는 컴포넌트" },
];

function Node({ state, label, children }: { state: State; label: string; children?: React.ReactNode }) {
  return (
    <div className={`rounded-md border p-2 text-xs ${STYLE[state]}`}>
      <p className="font-medium">{label}</p>
      {children && <div className="mt-2 grid grid-cols-2 gap-2">{children}</div>}
    </div>
  );
}

export function PropagationDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold">에러 바운더리 없음</p>
          <Node state="removed" label="App (루트)">
            <Node state="removed" label="Header" />
            <Node state="removed" label="Memo" />
            <div className="col-span-2">
              <Node state="source" label="Recommendations (에러 발생)" />
            </div>
          </Node>
          <p className="text-xs text-neutral-500">
            에러가 루트까지 올라가고, React는 루트 전체를 언마운트합니다. 화면이 통째로 비어 버립니다.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">위젯마다 에러 바운더리</p>
          <Node state="alive" label="App (루트)">
            <Node state="alive" label="Header" />
            <Node state="alive" label="Memo" />
            <div className="col-span-2">
              <Node state="fallback" label="ErrorBoundary → 폴백 UI">
                <div className="col-span-2">
                  <Node state="source" label="Recommendations (에러 발생)" />
                </div>
              </Node>
            </div>
          </Node>
          <p className="text-xs text-neutral-500">
            에러는 가장 가까운 바운더리에서 멈춥니다. 그 안쪽만 폴백 UI로 바뀌고 바깥은 그대로입니다.
          </p>
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        {LEGEND.map((item) => (
          <span key={item.state} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-sm border ${STYLE[item.state]}`} />
            {item.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
