// 이벤트가 action이 되고 reducer를 거쳐 다음 state가 되는 순서를 보여 주는 정적 도식

const STEPS = [
  { title: "클릭", code: "세일 상품만", note: "이벤트 핸들러가 실행됩니다" },
  { title: "action", code: '{ type: "toggleSale" }', note: "무슨 일이 있었는지만 적은 객체입니다" },
  { title: "reducer", code: "(state, action) => 다음 state", note: "필터를 바꾸고 페이지를 1로 되돌립니다" },
  { title: "렌더", code: "{ saleOnly: true, page: 1 }", note: "React가 새 state로 화면을 그립니다" },
];

export function DispatchFlowDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={`space-y-2 rounded-md border p-3 ${
              step.title === "reducer"
                ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
                : "border-neutral-200 dark:border-neutral-800"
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
        다음 값을 정하는 규칙은 노란 칸의 reducer에만 있습니다. 이벤트 핸들러는 state를 직접 계산하지 않습니다.
      </figcaption>
    </figure>
  );
}
