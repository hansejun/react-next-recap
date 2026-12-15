// 상태 하나가 바뀔 때 어떤 컴포넌트가 렌더되는지 비교하는 정적 도식 (Server Component)

const WIDGETS = ["카운터", "이름", "테마", "알림"];

function Box({ children, tone }: { children: React.ReactNode; tone: "rose" | "emerald" | "neutral" }) {
  const toneClass = {
    rose: "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200",
    emerald:
      "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
    neutral: "border-neutral-300 text-neutral-500 dark:border-neutral-700",
  }[tone];
  return <div className={`rounded border px-2 py-1.5 text-center text-xs ${toneClass}`}>{children}</div>;
}

function Column({
  title,
  source,
  tones,
  note,
}: {
  title: string;
  source: string;
  tones: ("rose" | "emerald" | "neutral")[];
  note: string;
}) {
  return (
    <div className="space-y-3 rounded border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-sm font-semibold">{title}</p>
      <Box tone="neutral">{source}</Box>
      <div className="text-center text-xs text-neutral-400">&darr; 카운터만 바뀜</div>
      <div className="grid grid-cols-2 gap-2">
        {WIDGETS.map((name, i) => (
          <Box key={name} tone={tones[i]}>
            {name}
            <span className="block text-[10px] opacity-70">{tones[i] === "neutral" ? "렌더 안 함" : "렌더"}</span>
          </Box>
        ))}
      </div>
      <p className="text-xs leading-5 text-neutral-500">{note}</p>
    </div>
  );
}

export function StoreDiagram() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Column
        title="Context"
        source="value = { count, userName, theme, notices }"
        tones={["rose", "rose", "rose", "rose"]}
        note="value 객체가 새로 만들어지면 useContext를 부른 컴포넌트는 어떤 필드를 읽는지와 상관없이 전부 렌더된다."
      />
      <Column
        title="useSyncExternalStore 스토어"
        source="store.setState → 리스너 호출 → selector 결과 비교"
        tones={["emerald", "neutral", "neutral", "neutral"]}
        note="리스너가 호출될 때마다 각 컴포넌트가 selector로 고른 값을 이전 값과 Object.is로 비교하고, 달라진 컴포넌트만 렌더된다."
      />
    </div>
  );
}
