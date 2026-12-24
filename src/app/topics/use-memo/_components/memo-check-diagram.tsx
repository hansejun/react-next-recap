// useMemo가 의존성을 비교해 계산할지, 저장한 결과를 돌려줄지 정하는 과정을 보여 주는 정적 도식

const ROWS = [
  { render: "처음 렌더", deps: "[stops A]", check: "이전 값 없음", result: "계산하고 저장", calc: true },
  { render: "지도 색 변경", deps: "[stops A]", check: "이전과 같음", result: "저장한 결과 사용", calc: false },
  { render: "배송지 변경", deps: "[stops B]", check: "이전과 다름", result: "다시 계산하고 저장", calc: true },
];

export function MemoCheckDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <ol className="space-y-2">
        {ROWS.map((row) => (
          <li
            key={row.render}
            className={`grid gap-1 rounded-md border p-3 text-xs sm:grid-cols-4 sm:gap-3 ${
              row.calc
                ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
                : "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40"
            }`}
          >
            <span className="font-semibold">{row.render}</span>
            <span className="font-mono">{row.deps}</span>
            <span>{row.check}</span>
            <span className="font-semibold">{row.result}</span>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs leading-5 text-neutral-500">
        노란 줄은 계산하는 렌더, 파란 줄은 계산을 건너뛰는 렌더입니다. 저장하는 결과는 마지막 하나뿐이라, 배송지를 A로 되돌리면
        다시 계산합니다.
      </figcaption>
    </figure>
  );
}
