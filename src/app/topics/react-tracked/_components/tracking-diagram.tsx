const box = "rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700";
const arrow = "text-center text-xs text-neutral-500";

/** 상태는 다른 도구가 갖고, React Tracked는 읽은 속성을 기록해 렌더 여부를 정하는 흐름 */
export function TrackingDiagram() {
  return (
    <figure className="rounded-lg border border-neutral-200 p-4 text-sm dark:border-neutral-800">
      <div className="space-y-2">
        <div className={box}>
          <p className="font-semibold">상태를 가진 쪽</p>
          <p className="text-neutral-600 dark:text-neutral-400">useState · useReducer · Zustand 스토어</p>
          <p className="mt-1 font-mono text-xs">{"{ size: 16, nickname: \"민트\" }"}</p>
        </div>
        <p className={arrow}>↓ 상태 객체를 Proxy로 감싸 건네줍니다</p>
        <div className={`${box} border-dashed`}>
          <p className="font-semibold">React Tracked</p>
          <p className="text-neutral-600 dark:text-neutral-400">
            렌더에서 <code>state.size</code>를 읽으면 &quot;이 컴포넌트는 size를 읽었다&quot;고 기록합니다
          </p>
        </div>
        <p className={arrow}>↓ 상태가 바뀌면 기록한 속성만 이전 값과 비교합니다</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-md border border-emerald-600 bg-emerald-50 px-3 py-2 dark:border-emerald-500 dark:bg-emerald-950/40">
            <p className="font-semibold">size가 바뀜</p>
            <p>다시 렌더합니다</p>
          </div>
          <div className={box}>
            <p className="font-semibold">nickname만 바뀜</p>
            <p>렌더하지 않습니다</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-neutral-500">
        위 흐름은 size만 읽는 컴포넌트를 예로 들었습니다. 구독할 값을 코드로 적지 않아도, 렌더에서 읽은 속성이 구독 대상이 됩니다.
      </figcaption>
    </figure>
  );
}
