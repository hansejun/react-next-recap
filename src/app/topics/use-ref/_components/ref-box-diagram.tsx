// 렌더마다 지역 변수, state, ref가 어떻게 되는지 비교하는 정적 도식

const ROWS = [
  { name: "let count", first: "0", change: "count = 1", second: "0", screen: "그대로", note: "함수가 다시 실행되며 새로 만들어집니다" },
  { name: "useState", first: "0", change: "setCount(1)", second: "1", screen: "1로 바뀜", note: "React가 값을 보관하고 렌더를 예약합니다" },
  { name: "useRef", first: "0", change: "ref.current = 1", second: "1", screen: "그대로", note: "React가 같은 객체를 돌려주고 렌더는 하지 않습니다" },
];

export function RefBoxDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-3 md:grid-cols-3">
        {ROWS.map((row) => (
          <div
            key={row.name}
            className={`space-y-2 rounded-md border p-3 text-xs ${
              row.name === "useRef"
                ? "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40"
                : "border-neutral-200 dark:border-neutral-800"
            }`}
          >
            <p className="font-mono text-sm font-semibold">{row.name}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              <dt className="text-neutral-500">처음 값</dt>
              <dd className="font-mono">{row.first}</dd>
              <dt className="text-neutral-500">바꾸기</dt>
              <dd className="font-mono">{row.change}</dd>
              <dt className="text-neutral-500">바꾼 직후 화면</dt>
              <dd>{row.screen}</dd>
              <dt className="text-neutral-500">다음 렌더의 값</dt>
              <dd className="font-mono">{row.second}</dd>
            </dl>
            <p className="leading-5 text-neutral-600 dark:text-neutral-400">{row.note}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        ref는 다음 렌더까지 남는다는 점에서 state와 같고, 화면을 바꾸지 않는다는 점에서 지역 변수와 같습니다.
      </figcaption>
    </figure>
  );
}
