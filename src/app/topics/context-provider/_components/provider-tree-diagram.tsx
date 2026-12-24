// App이 사용자 state를 가진 구조와 UserProvider가 가진 구조에서, 사용자를 바꿀 때 렌더되는 범위를 비교하는 정적 도식

const RENDER = "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40";
const SKIP = "border-dashed border-neutral-300 dark:border-neutral-700";

function Node({ name, note, render, indent = 0 }: { name: string; note: string; render: boolean; indent?: number }) {
  return (
    <div style={{ marginLeft: indent * 16 }} className={`rounded border px-3 py-2 text-xs ${render ? RENDER : SKIP}`}>
      <span className="font-mono font-semibold">{name}</span>
      <span className="ml-2 text-neutral-600 dark:text-neutral-400">{note}</span>
    </div>
  );
}

export function ProviderTreeDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold">App이 state를 가진 경우</p>
          <Node name="App" note="state 변경" render />
          <Node name="UserContext" note="새 값" render indent={1} />
          <Node name="Profile" note="값을 읽음" render indent={2} />
          <Node name="Notice" note="읽지 않지만 렌더" render indent={2} />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">UserProvider가 state를 가진 경우</p>
          <Node name="App" note="렌더 안 됨" render={false} />
          <Node name="UserProvider" note="state 변경" render indent={1} />
          <Node name="Profile" note="값을 읽음" render indent={2} />
          <Node name="Notice" note="렌더 안 됨" render={false} indent={2} />
        </div>
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        사용자를 바꿀 때 노란 칸은 렌더되고 점선 칸은 건너뜁니다.
      </figcaption>
    </figure>
  );
}
