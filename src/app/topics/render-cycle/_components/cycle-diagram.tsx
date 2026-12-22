// 이벤트 루프 한 바퀴 안에서 React의 일이 어디에 들어가는지 보여 주는 정적 도식

const STAGES: { title: string; loop: string; react: string[]; box: string; dot: string }[] = [
  {
    title: "1. 태스크 하나",
    loop: "클릭, 타이머, 네트워크 응답, 메시지 중 하나를 꺼내 끝까지 실행합니다",
    react: ["이벤트 핸들러 실행", "setState: 업데이트를 큐에 넣고 렌더를 예약만 함", "Scheduler 태스크: 타이머·fetch·트랜지션의 렌더"],
    box: "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40",
    dot: "text-sky-600 dark:text-sky-400",
  },
  {
    title: "2. 마이크로태스크 전부",
    loop: "콜 스택이 비면 큐가 빌 때까지 실행합니다. 도중에 추가된 마이크로태스크도 포함합니다",
    react: ["클릭·입력의 렌더와 커밋", "렌더 → DOM 변경 → useLayoutEffect", "나머지 업데이트는 Scheduler에 넘김"],
    box: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40",
    dot: "text-amber-600 dark:text-amber-400",
  },
  {
    title: "3. 렌더링 기회",
    loop: "화면을 갱신할 때가 됐으면(60Hz라면 약 16.7ms마다) 프레임을 그립니다",
    react: ["requestAnimationFrame 콜백", "스타일 계산 → 레이아웃", "페인트 → 합성: 이때 처음으로 화면에 나타남"],
    box: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40",
    dot: "text-emerald-600 dark:text-emerald-400",
  },
];

export function CycleDiagram() {
  return (
    <figure className="space-y-3 rounded-lg border border-neutral-200 p-4 leading-5 dark:border-neutral-800">
      <ol className="grid gap-3 sm:grid-cols-3">
        {STAGES.map((stage, index) => (
          <li key={stage.title} className={`relative rounded border p-3 ${stage.box}`}>
            <p className="text-sm font-semibold">{stage.title}</p>
            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">{stage.loop}</p>
            <ul className="mt-3 space-y-1 border-t border-neutral-300/60 pt-2 text-xs dark:border-neutral-700">
              {stage.react.map((item) => (
                <li key={item} className="flex gap-1.5">
                  <span className={stage.dot}>•</span>
                  {item}
                </li>
              ))}
            </ul>
            {index < STAGES.length - 1 && (
              <span aria-hidden className="absolute top-1/2 -right-2.5 z-1 hidden text-neutral-400 sm:block">
                ▶
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="rounded border border-dashed border-neutral-300 py-1 text-center text-xs text-neutral-500 dark:border-neutral-700">
        ↩ 다음 태스크를 꺼내 1번부터 다시 반복합니다
      </p>
      <figcaption className="text-xs text-neutral-500">
        화면은 3번에서만 바뀝니다. 1번이나 2번이 끝나지 않으면 3번은 실행되지 않습니다. 또 3번은 반복할 때마다 실행되지도 않습니다. 갱신할
        때가 아니면 3번을 건너뛰고 다음 태스크를 실행합니다.
      </figcaption>
    </figure>
  );
}
