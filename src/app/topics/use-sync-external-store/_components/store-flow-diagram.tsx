// useSyncExternalStore가 외부 스토어와 주고받는 흐름을 보여 주는 정적 도식

const RENDER_STEPS = [
  { title: "렌더", detail: "getSnapshot()을 호출해 현재 값을 읽음" },
  { title: "커밋 후", detail: "subscribe(callback)로 변경 알림을 등록함" },
  { title: "스토어 변경", detail: "스토어가 등록된 callback을 호출함" },
  { title: "비교", detail: "getSnapshot()을 다시 불러 Object.is로 이전 값과 비교함" },
  { title: "다시 렌더", detail: "값이 달라졌을 때만, 동기 우선순위로 다시 렌더함" },
];

export function StoreFlowDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded border border-sky-300 bg-sky-50 p-3 dark:border-sky-800 dark:bg-sky-950/40">
          <p className="text-xs font-semibold">외부 스토어 (React 밖)</p>
          <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
            <li>getState() / 현재 값</li>
            <li>subscribe(listener) → unsubscribe</li>
            <li>값이 바뀌면 listener 호출</li>
          </ul>
          <p className="mt-2 text-[11px] text-neutral-500">예: navigator.onLine, matchMedia, localStorage, 모듈 변수 스토어</p>
        </div>
        <div className="flex flex-col items-center justify-center gap-1 text-[11px] text-neutral-500">
          <span>← subscribe</span>
          <span>← getSnapshot</span>
          <span>callback →</span>
        </div>
        <div className="rounded border border-neutral-300 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
          <p className="text-xs font-semibold">컴포넌트</p>
          <p className="mt-1 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
            const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
          </p>
          <p className="mt-2 text-[11px] text-neutral-500">
            서버 렌더와 하이드레이션에서는 getServerSnapshot의 값을 씁니다.
          </p>
        </div>
      </div>
      <ol className="grid gap-2 sm:grid-cols-5">
        {RENDER_STEPS.map((step, i) => (
          <li
            key={step.title}
            className={`rounded border p-2 ${
              i === 3
                ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
                : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900"
            }`}
          >
            <p className="text-xs font-semibold">
              {i + 1}. {step.title}
            </p>
            <p className="mt-1 text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">{step.detail}</p>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs text-neutral-500">
        4번의 비교가 이 훅의 핵심입니다. 값이 같으면 렌더하지 않으므로, getSnapshot은 스토어가 바뀌지 않는 한 같은
        값(같은 참조)을 돌려줘야 합니다. 동시성 렌더 도중 값이 바뀐 것을 발견하면 React는 그 렌더를 버리고 동기적으로 다시
        렌더합니다. 그래서 한 화면에 서로 다른 값이 섞여 커밋되지 않습니다.
      </figcaption>
    </figure>
  );
}
