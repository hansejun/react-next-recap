// 부모가 렌더될 때 자식이 렌더되는지 결정하는 흐름과, 메모 전에 먼저 고려할 구조 개선 (정적 도식)

type Tone = "neutral" | "amber" | "emerald" | "rose";

const TONE: Record<Tone, string> = {
  neutral: "border-neutral-300 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
  amber: "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200",
  emerald:
    "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200",
  rose: "border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200",
};

const LEGEND: { tone: Tone; label: string }[] = [
  { tone: "neutral", label: "판단 단계" },
  { tone: "amber", label: "자식이 렌더됨" },
  { tone: "emerald", label: "렌더를 건너뜀" },
  { tone: "rose", label: "비교가 실패하는 지점" },
];

function Node({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return <div className={`rounded border px-3 py-1.5 text-center text-xs font-medium ${TONE[tone]}`}>{children}</div>;
}

function Branch({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 text-right font-mono text-[10px] text-neutral-500">{label} →</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Down() {
  return <p className="text-center text-neutral-400">↓</p>;
}

interface TreeLine {
  text: string;
  tone?: Tone;
}

function Tree({ title, lines, note }: { title: string; lines: TreeLine[]; note: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold">{title}</p>
      <pre className="rounded border border-neutral-200 p-3 font-mono text-[11px] leading-5 dark:border-neutral-800">
        {lines.map((line, i) => (
          <span
            key={i}
            className={`block ${
              line.tone === "rose"
                ? "text-rose-600 dark:text-rose-400"
                : line.tone === "emerald"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-neutral-600 dark:text-neutral-400"
            }`}
          >
            {line.text}
          </span>
        ))}
      </pre>
      <p className="text-xs text-neutral-500">{note}</p>
    </div>
  );
}

export function MemoDiagram() {
  return (
    <figure className="space-y-6 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded border ${TONE[item.tone]}`} />
            {item.label}
          </li>
        ))}
      </ul>

      <div className="grid gap-8 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-semibold">부모가 렌더되면 자식은 어떻게 되나</p>
          <Node>부모 컴포넌트가 렌더됨</Node>
          <Down />
          <Node>자식이 memo로 감싸져 있나?</Node>
          <Branch label="아니오">
            <Node tone="amber">자식도 무조건 렌더</Node>
          </Branch>
          <Branch label="예">
            <Node>props를 하나씩 Object.is로 비교</Node>
          </Branch>
          <Branch label="모두 같음">
            <Node tone="emerald">렌더 건너뜀 (이전 결과 재사용)</Node>
          </Branch>
          <Branch label="하나라도 다름">
            <Node tone="amber">자식 렌더</Node>
          </Branch>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold">memo를 붙였는데도 비교가 실패하는 props</p>
          <div className="space-y-1.5">
            <Node tone="rose">{"style={{ opacity: 1 }}"}</Node>
            <Node tone="rose">{"onSelect={() => setSelected(id)}"}</Node>
            <Node tone="rose">{"items={[a, b]}"}</Node>
          </div>
          <p className="text-xs text-neutral-500">
            렌더할 때마다 새 객체·함수·배열이 만들어집니다. 내용이 같아도 참조가 달라서{" "}
            <code className="font-mono">Object.is({"{}"}, {"{}"})</code>는 false이고, memo는 매번 렌더를 건너뛰지 못합니다.
          </p>
        </div>
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
        <p className="text-xs font-semibold">memo 전에 구조부터: 자주 바뀌는 state를 렌더 범위 밖으로</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <Tree
            title="state를 아래로 내리기"
            lines={[
              { text: "Page  (note state)", tone: "rose" },
              { text: "├─ NoteInput", tone: "rose" },
              { text: "└─ ProductList  ← 매 입력마다 렌더", tone: "rose" },
              { text: "" },
              { text: "Page" },
              { text: "├─ NoteInput  (note state)", tone: "emerald" },
              { text: "└─ ProductList  ← 영향 없음", tone: "emerald" },
            ]}
            note="state를 쓰는 컴포넌트로 옮기면 다시 렌더되는 범위가 그 컴포넌트로 줄어듭니다."
          />
          <Tree
            title="children으로 넘기기"
            lines={[
              { text: "Layout  (scrollY state)", tone: "rose" },
              { text: "└─ <ProductList />  ← 직접 렌더", tone: "rose" },
              { text: "" },
              { text: "Layout  (scrollY state)", tone: "emerald" },
              { text: "└─ {children}  ← 부모가 만든 element", tone: "emerald" },
              { text: "" },
              { text: "<Layout><ProductList /></Layout>" },
            ]}
            note="element를 바깥에서 만들어 children으로 받으면, Layout의 state가 바뀌어도 children은 같은 참조라 다시 렌더되지 않습니다."
          />
        </div>
      </div>
    </figure>
  );
}
