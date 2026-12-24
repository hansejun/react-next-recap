// 렌더마다 useState가 돌려주는 값이 고정되고, setter 호출이 다음 렌더를 예약하는 과정을 보여 주는 정적 도식

const STEPS = [
  { title: "첫 번째 렌더", code: 'useState("회의실") → "회의실"', note: "인자로 넘긴 값을 처음 값으로 씁니다" },
  { title: "클릭", code: 'setCategory("장비")', note: "지금 렌더의 category는 그대로이고 다음 렌더가 예약됩니다" },
  { title: "두 번째 렌더", code: 'useState("회의실") → "장비"', note: "인자는 무시하고 저장해 둔 값을 돌려줍니다" },
];

export function RenderSnapshotDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="grid gap-3 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={`space-y-2 rounded-md border p-3 ${
              index === 1
                ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
                : "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40"
            }`}
          >
            <p className="text-sm font-semibold">
              {index + 1}. {step.title}
            </p>
            <p className="font-mono text-xs break-all">{step.code}</p>
            <p className="text-xs leading-5 text-neutral-600 dark:text-neutral-400">{step.note}</p>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs leading-5 text-neutral-500">
        파란 칸은 렌더, 노란 칸은 이벤트입니다. 한 렌더 안에서 <code>category</code>는 바뀌지 않습니다.
      </figcaption>
    </figure>
  );
}
