// 같은 화면의 두 영역이 값을 어디서 읽고, 값이 바뀌면 무엇이 다시 렌더되는지 세 방식을 나란히 보여 주는 정적 도식

const card = "space-y-2 rounded-lg border border-neutral-300 p-3 dark:border-neutral-700";
const source = "rounded border border-dashed border-neutral-400 px-2 py-1 text-center font-mono text-xs dark:border-neutral-600";
const reader = "rounded border border-neutral-300 px-2 py-1 text-xs dark:border-neutral-700";
const changed = "rounded border border-emerald-600 bg-emerald-50 px-2 py-1 text-xs dark:border-emerald-500 dark:bg-emerald-950/40";
const wasted = "rounded border border-rose-600 bg-rose-50 px-2 py-1 text-xs dark:border-rose-500 dark:bg-rose-950/40";

export function CombineDiagram() {
  return (
    <figure className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="mb-3 text-sm">영역 A의 수량을 1 늘렸을 때</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className={card}>
          <p className="text-sm font-semibold">모듈 상태 + 구독</p>
          <p className={source}>스토어 1개</p>
          <p className={changed}>A 수량: 렌더</p>
          <p className={reader}>A 색상: 그대로</p>
          <p className={changed}>B 수량: 함께 바뀜</p>
          <p className={reader}>B 색상: 그대로</p>
        </div>
        <div className={card}>
          <p className="text-sm font-semibold">Context에 상태 값</p>
          <p className={source}>Provider마다 값</p>
          <p className={changed}>A 수량: 렌더</p>
          <p className={wasted}>A 색상: 값은 같은데 렌더</p>
          <p className={reader}>B 수량: 그대로</p>
          <p className={reader}>B 색상: 그대로</p>
        </div>
        <div className={card}>
          <p className="text-sm font-semibold">Context에 스토어 + 구독</p>
          <p className={source}>Provider마다 스토어</p>
          <p className={changed}>A 수량: 렌더</p>
          <p className={reader}>A 색상: 그대로</p>
          <p className={reader}>B 수량: 그대로</p>
          <p className={reader}>B 색상: 그대로</p>
        </div>
      </div>
      <figcaption className="mt-3 text-xs leading-5 text-neutral-500">
        초록은 값이 바뀌어 다시 렌더된 곳, 빨강은 값이 그대로인데 다시 렌더된 곳입니다. 가운데는 수량과 색상을 객체
        하나로 묶어 Context 하나에 담은 경우입니다.
      </figcaption>
    </figure>
  );
}
