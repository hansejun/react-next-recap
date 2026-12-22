// Props Collection과 Prop Getter가 사용자 props와 내부 props를 합치는 흐름 (정적 도식)

const BOX = "rounded border px-2.5 py-2 text-xs";
const NEUTRAL = `${BOX} border-neutral-300 dark:border-neutral-700`;
const USER = `${BOX} border-sky-400 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200`;
const MERGE = `${BOX} border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200`;
const BAD = `${BOX} border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200`;

function Arrow() {
  return <p className="text-center text-neutral-400">↓</p>;
}

const LEGEND = [
  { style: USER, label: "사용자(사용하는 쪽)가 넘기는 props" },
  { style: NEUTRAL, label: "훅 내부 props" },
  { style: MERGE, label: "합쳐진 결과" },
  { style: BAD, label: "덮어써져 사라지는 동작" },
];

export function PropGettersDiagram() {
  return (
    <figure className="space-y-4">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold">Props Collection</p>
          <div className={NEUTRAL}>
            <p className="font-mono">useDisclosure()</p>
            <p className="mt-1 text-neutral-500">상태와 미리 만든 객체</p>
          </div>
          <Arrow />
          <div className={NEUTRAL}>
            <p className="font-mono">togglerProps = {"{"}</p>
            <p className="pl-3 font-mono">onClick: toggle,</p>
            <p className="pl-3 font-mono">&quot;aria-expanded&quot;, &quot;aria-controls&quot;</p>
            <p className="font-mono">{"}"}</p>
          </div>
          <Arrow />
          <div className={NEUTRAL}>
            <p className="font-mono">{"<button {...togglerProps}"}</p>
            <p className="font-mono">
              <span className="rounded bg-sky-200 px-1 text-sky-900 dark:bg-sky-900 dark:text-sky-100">
                onClick=&#123;track&#125;
              </span>
              {" />"}
            </p>
          </div>
          <div className={BAD}>
            <p>뒤에 온 onClick이 내부 onClick(toggle)을 덮어씁니다. 앞에 두면 사용자 핸들러가 무시됩니다.</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-sm font-semibold">Prop Getter</p>
          <div className="grid grid-cols-2 gap-2">
            <div className={USER}>
              <p className="font-medium">사용자 props</p>
              <p className="font-mono">onClick: track</p>
              <p className="font-mono">ref, className</p>
            </div>
            <div className={NEUTRAL}>
              <p className="font-medium">내부 props</p>
              <p className="font-mono">toggle, id</p>
              <p className="font-mono">aria-*, ref</p>
            </div>
          </div>
          <Arrow />
          <div className={NEUTRAL}>
            <p className="font-mono">getTogglerProps(userProps)</p>
            <ul className="mt-1 space-y-0.5 text-neutral-500">
              <li>onClick: callAll(사용자, 내부)</li>
              <li>ref: mergeRefs(사용자, 내부)</li>
              <li>aria·id: 기본값 제공, 사용자 값 우선</li>
            </ul>
          </div>
          <Arrow />
          <div className={MERGE}>
            <p className="font-mono">{"<button {...getTogglerProps({ onClick: track })} />"}</p>
            <p className="mt-1">track과 toggle이 모두 실행되고 aria가 붙습니다.</p>
          </div>
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-sm border ${item.style}`} />
            {item.label}
          </li>
        ))}
      </ul>
      <figcaption className="text-xs text-neutral-500">
        Props Collection은 값을 그대로 건네고, Prop Getter는 사용자 props를 받아 규칙에 따라 합쳐서 건넵니다.
      </figcaption>
    </figure>
  );
}
