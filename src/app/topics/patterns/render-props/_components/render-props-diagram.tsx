// Render Props 구조: 로직을 가진 컴포넌트가 자기 상태를 인자로 함수를 호출하고, 반환된 JSX가 그 컴포넌트의 자리에 그려진다 (정적 도식)

const UIS = [
  { label: "점 UI", note: "좌표에 점을 찍는다" },
  { label: "텍스트 UI", note: "x: 120, y: 48" },
  { label: "격자 UI", note: "칸을 강조한다" },
];

export function RenderPropsDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
        {/* 로직을 가진 컴포넌트 */}
        <div className="space-y-2 rounded-md border border-sky-400 bg-sky-50 p-3 dark:border-sky-700 dark:bg-sky-950/40">
          <p className="font-mono text-xs font-semibold text-sky-900 dark:text-sky-200">{"<Mouse>"}</p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">상태 (x, y)를 들고 있다. 무엇을 그릴지는 모른다.</p>
          <div className="rounded border border-dashed border-sky-400 px-2 py-1.5 text-center font-mono text-xs dark:border-sky-700">
            return children(&#123; x, y &#125;)
          </div>
        </div>

        {/* 호출 화살표 */}
        <div className="flex flex-col items-center justify-center gap-1 text-xs text-neutral-500">
          <span>상태를 인자로</span>
          <span aria-hidden>⇄</span>
          <span>JSX를 반환</span>
        </div>

        {/* 사용하는 쪽 */}
        <div className="space-y-2">
          {UIS.map((ui) => (
            <div
              key={ui.label}
              className="rounded-md border border-emerald-400 bg-emerald-50 px-3 py-2 dark:border-emerald-700 dark:bg-emerald-950/40"
            >
              <p className="font-mono text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                {"{({ x, y }) => ...}"}
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                {ui.label}: {ui.note}
              </p>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-400" />
          로직(상태)을 가진 컴포넌트
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          사용하는 쪽이 정하는 UI
        </span>
        <span>같은 로직에 UI만 바꿔 끼운다. 반환된 JSX는 <code>&lt;Mouse&gt;</code>가 있는 자리에 그려진다.</span>
      </figcaption>
    </figure>
  );
}
