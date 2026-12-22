// Compound Components의 구조: Provider가 상태를 들고, 하위 부품이 Context로 공유한다 (정적 도식)

function Node({ label, tone = "plain", note }: { label: string; tone?: "plain" | "provider" | "part"; note?: string }) {
  const style = {
    plain: "border-neutral-300 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
    provider:
      "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200",
    part: "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200",
  }[tone];
  return (
    <div className={`rounded border px-2.5 py-1.5 ${style}`}>
      <p className="font-mono text-xs font-semibold">{label}</p>
      {note && <p className="text-[10px] opacity-80">{note}</p>}
    </div>
  );
}

function Tree() {
  return (
    <div className="space-y-2">
      <p className="font-mono text-sm font-semibold">compound: 하위 컴포넌트를 직접 조합한다</p>
      <Node label="<Tabs defaultValue='a'>" tone="provider" note="state: value  ·  Context로 제공" />
      <div className="ml-4 space-y-2 border-l border-dashed border-sky-400 pl-4">
        <Node label="<Tabs.List>" tone="part" />
        <div className="ml-4 flex flex-wrap gap-2 border-l border-dashed border-neutral-300 pl-4 dark:border-neutral-700">
          <Node label="Trigger a" tone="part" note="value='a'" />
          <Node label="Trigger b" tone="part" note="value='b'" />
          <Node label="Trigger c" tone="part" note="value='c'" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Node label="Panel a" tone="part" note="value='a'" />
          <Node label="Panel b" tone="part" note="value='b'" />
          <Node label="Panel c" tone="part" note="value='c'" />
        </div>
      </div>
      <p className="text-xs text-neutral-500">
        점선은 Context의 범위입니다. 하위 컴포넌트는 부모-자식 관계가 아니어도(Panel은 List 밖) 같은 Provider 아래에만 있으면
        상태를 공유합니다. 배치·순서·감싸기는 사용하는 쪽이 정합니다.
      </p>
    </div>
  );
}

function Analogy() {
  return (
    <div className="space-y-2">
      <p className="font-mono text-sm font-semibold">HTML의 select와 option</p>
      <pre className="overflow-x-auto rounded border border-neutral-200 p-3 font-mono text-xs leading-5 dark:border-neutral-800">{`<select>
  <option value="a">개요</option>
  <option value="b">스펙</option>
</select>`}</pre>
      <p className="text-xs text-neutral-500">
        <code>select</code> 혼자서는 의미가 없고 <code>option</code>도 마찬가지입니다. 둘이 함께 하나의 위젯이
        되며, 옵션 목록을 prop 배열로 넘기지 않고 마크업으로 씁니다. compound components는 이 구조를 React 컴포넌트로
        옮긴 것입니다.
      </p>
      <div className="rounded border border-rose-300 bg-rose-50 p-2 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
        <p className="font-mono font-semibold">monolithic: 한 컴포넌트에 props로 전부 넘긴다</p>
        <p className="font-mono">{"<Tabs items={[...]} renderLabel showIcon ... />"}</p>
      </div>
    </div>
  );
}

export function CompoundDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid gap-8 sm:grid-cols-2">
        <Tree />
        <Analogy />
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50" />
          상태를 가진 Provider
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50" />
          Context를 읽는 하위 컴포넌트
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-sky-400" />
          Context 범위
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50" />
          대비되는 모놀리식 API
        </span>
      </figcaption>
    </figure>
  );
}
