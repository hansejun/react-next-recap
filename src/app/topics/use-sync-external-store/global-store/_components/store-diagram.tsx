// 카운터 +1을 눌렀을 때 위젯마다 무슨 일이 일어나는지 Context와 스토어를 나란히 보여주는 정적 도식 (서버 컴포넌트)

type Tone = "rose" | "emerald" | "neutral";

const toneClass: Record<Tone, string> = {
  rose: "border-rose-600 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100",
  emerald:
    "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100",
  neutral: "border-neutral-300 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
};

interface Row {
  name: string;
  /** 위젯이 보여주는 값의 변화 */
  change: string;
  result: string;
  tone: Tone;
}

function Column({ title, steps, rows, note }: { title: string; steps: string[]; rows: Row[]; note: string }) {
  return (
    <div className="space-y-3 rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <p className="text-sm font-semibold">{title}</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-neutral-700 dark:text-neutral-300">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <ul className="space-y-2">
        {rows.map((row) => (
          <li key={row.name} className={`rounded-md border px-3 py-2 text-sm leading-5 ${toneClass[row.tone]}`}>
            <span className="font-medium">{row.name}</span>
            <span className="ml-2 font-mono text-xs">{row.change}</span>
            <span className="block text-xs font-medium">{row.result}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-400">{note}</p>
    </div>
  );
}

export function StoreDiagram() {
  return (
    <figure className="grid gap-3 sm:grid-cols-2" aria-label="카운터 +1을 눌렀을 때 Context와 스토어의 렌더 비교">
      <Column
        title="Context: 읽는 모두가 렌더"
        steps={["새 state 객체를 만듭니다", "새 value를 내려 줍니다", "value가 달라졌으므로 읽는 컴포넌트를 모두 렌더합니다"]}
        rows={[
          { name: "카운터", change: "0 → 1", result: "값이 바뀌어 렌더", tone: "emerald" },
          { name: "이름", change: "민지 → 민지", result: "값은 그대로인데 렌더", tone: "rose" },
          { name: "테마", change: "light → light", result: "값은 그대로인데 렌더", tone: "rose" },
          { name: "알림", change: "0건 → 0건", result: "값은 그대로인데 렌더", tone: "rose" },
        ]}
        note="Context는 어느 컴포넌트가 어느 필드를 쓰는지 모릅니다."
      />
      <Column
        title="스토어: 값이 달라진 위젯만 렌더"
        steps={["새 상태를 만들고 구독자 모두에게 알립니다", "위젯마다 selector를 다시 실행해 이전 값과 비교합니다", "달라진 위젯만 렌더합니다"]}
        rows={[
          { name: "카운터", change: "0 → 1", result: "값이 바뀌어 렌더", tone: "emerald" },
          { name: "이름", change: "민지 → 민지", result: "렌더 안 됨", tone: "neutral" },
          { name: "테마", change: "light → light", result: "렌더 안 됨", tone: "neutral" },
          { name: "알림", change: "0건 → 0건", result: "렌더 안 됨", tone: "neutral" },
        ]}
        note="알림은 모두 받지만, 값이 같은 위젯은 렌더하지 않습니다."
      />
    </figure>
  );
}
