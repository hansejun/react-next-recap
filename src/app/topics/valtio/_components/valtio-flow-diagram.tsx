// Valtio에서 쓰기와 읽기가 지나는 길을 두 줄로 보여 주는 정적 도식
const box = "flex min-w-0 flex-1 flex-col justify-center rounded-md border border-neutral-300 p-3 text-center dark:border-neutral-700";
const arrow = "flex shrink-0 items-center justify-center text-neutral-400 sm:px-1";

const ROWS = [
  {
    name: "쓰기",
    steps: [
      ["++state.count", "이벤트 핸들러가 객체를 직접 바꾼다"],
      ["proxy", "set 동작을 가로채 버전을 올린다"],
      ["구독자에게 알림", "한꺼번에 일어난 변경은 모아서 한 번 알린다"],
    ],
  },
  {
    name: "읽기",
    steps: [
      ["snapshot", "그 시점의 동결된 사본을 만든다"],
      ["useSnapshot", "렌더에서 읽은 속성을 기록한다"],
      ["다시 렌더", "기록한 속성의 값이 달라졌을 때만"],
    ],
  },
];

export function ValtioFlowDiagram() {
  return (
    <figure className="space-y-4">
      {ROWS.map((row) => (
        <div key={row.name} className="space-y-2">
          <p className="text-xs font-semibold text-neutral-500">{row.name}</p>
          <ol className="flex flex-col gap-1 sm:flex-row">
            {row.steps.map(([title, description], index) => (
              <li key={title} className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row">
                {index > 0 && (
                  <span className={arrow} aria-hidden>
                    <span className="sm:hidden">↓</span>
                    <span className="hidden sm:inline">→</span>
                  </span>
                )}
                <div className={box}>
                  <p className="font-mono text-sm font-semibold break-words text-foreground">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-600 dark:text-neutral-400">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption className="text-xs text-neutral-500">
        쓰는 곳은 proxy 객체이고, 렌더에서 읽는 곳은 스냅샷입니다.
      </figcaption>
    </figure>
  );
}
