// 상태 끌어올리기, useReducer 흐름, State Reducer, 제어/비제어 컴포넌트 (정적 도식)

const BOX = "rounded border px-2.5 py-1.5 text-xs";
const NEUTRAL = `${BOX} border-neutral-300 dark:border-neutral-700`;
const SKY = `${BOX} border-sky-400 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200`;
const GOOD = `${BOX} border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200`;
const AMBER = `${BOX} border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200`;
const BAD = `${BOX} border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200`;

const LEGEND = [
  { style: SKY, label: "state(Single Source of Truth)" },
  { style: GOOD, label: "순수 함수·정상 흐름" },
  { style: AMBER, label: "사용하는 쪽이 추가하는 부분" },
  { style: BAD, label: "복사된 state·동기화 effect" },
];

function Panel({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-sm font-semibold">{title}</p>
      {children}
      <p className="text-xs text-neutral-500">{note}</p>
    </div>
  );
}

function Down({ label }: { label?: string }) {
  return (
    <p className="text-center text-xs text-neutral-400">
      ↓ {label && <span className="font-mono">{label}</span>}
    </p>
  );
}

export function LiftedStateDiagram() {
  return (
    <figure className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="(a) Lifting State Up" note="각자 state를 두고 맞추면 서로 다른 값이 보이는 순간이 생깁니다. 공통 부모로 올리면 값이 하나입니다.">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <p className="text-xs text-rose-600 dark:text-rose-400">Before</p>
              <div className="grid grid-cols-2 gap-1.5">
                <div className={BAD}>
                  <p className="font-mono">Picker</p>
                  <p className="font-mono">qty=2</p>
                </div>
                <div className={BAD}>
                  <p className="font-mono">Summary</p>
                  <p className="font-mono">qty=1</p>
                </div>
              </div>
              <p className="text-center text-xs text-rose-600 dark:text-rose-400">↔ useEffect로 동기화</p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs text-emerald-600 dark:text-emerald-400">After</p>
              <div className={SKY}>
                <p className="font-mono">Cart (parent)</p>
                <p className="font-mono">qty=2</p>
              </div>
              <Down label="props / onChange" />
              <div className="grid grid-cols-2 gap-1.5">
                <div className={NEUTRAL}>
                  <p className="font-mono">Picker</p>
                </div>
                <div className={NEUTRAL}>
                  <p className="font-mono">Summary</p>
                </div>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="(b) useReducer" note="상태 변경을 reducer 한곳에 모으고, 상태는 Discriminated Union으로 정의합니다. error와 data는 같은 상태에 함께 있을 수 없습니다.">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className={NEUTRAL}>이벤트</span>
            <span className="text-neutral-400">→</span>
            <span className={NEUTRAL}>dispatch(action)</span>
            <span className="text-neutral-400">→</span>
            <span className={GOOD}>reducer(state, action)</span>
            <span className="text-neutral-400">→</span>
            <span className={SKY}>새 state</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className={NEUTRAL}>idle</span>
            <span className="text-neutral-400">→</span>
            <span className={NEUTRAL}>loading</span>
            <span className="text-neutral-400">→</span>
            <span className={GOOD}>success {"{ data }"}</span>
            <span className="text-neutral-400">/</span>
            <span className={BAD}>error {"{ error }"}</span>
            <span className="text-neutral-400">→ loading</span>
          </div>
        </Panel>

        <Panel title="(c) State Reducer" note="훅이 기본 상태 변경 로직을 가지고, 사용하는 쪽이 reducer를 넘겨 결과를 덧붙이거나 바꿉니다.">
          <div className="space-y-1.5">
            <div className={AMBER}>
              <p className="font-mono">{"useCart({ reducer: limited })"}</p>
            </div>
            <Down label="action" />
            <div className={AMBER}>
              <p className="font-mono">limited(state, action)</p>
              <p className="mt-0.5 text-neutral-500">기본 reducer로 next 계산 → 수량을 5개로 제한</p>
            </div>
            <Down label="next" />
            <div className={GOOD}>
              <p className="font-mono">cartReducer(state, action)</p>
            </div>
          </div>
        </Panel>

        <Panel title="(d) 제어 / 비제어" note="비제어는 컴포넌트가 state를 가지고, 제어는 부모가 state를 가집니다. Lifting State Up은 비제어를 제어로 바꾸는 일입니다.">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <p className="text-xs text-neutral-500">비제어</p>
              <div className={NEUTRAL}>
                <p className="font-mono">{"<Input defaultValue />"}</p>
                <p className="mt-1 rounded bg-sky-100 px-1 font-mono text-sky-900 dark:bg-sky-950 dark:text-sky-200">내부 state</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs text-neutral-500">제어</p>
              <div className={NEUTRAL}>
                <p className="font-mono">{"<Input value onChange />"}</p>
                <p className="mt-1 rounded bg-sky-100 px-1 font-mono text-sky-900 dark:bg-sky-950 dark:text-sky-200">부모 state</p>
              </div>
            </div>
          </div>
        </Panel>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-sm border ${item.style}`} />
            {item.label}
          </li>
        ))}
      </ul>
    </figure>
  );
}
