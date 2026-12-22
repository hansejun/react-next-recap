// useEffect 구독과 useSyncExternalStore 구독이 값을 읽는 시점을 비교하는 정적 도식

const rows = [
  {
    name: "useState(읽기) + effect",
    tone: "rose",
    steps: [
      ["렌더", "값 읽기 (A)"],
      ["커밋", "화면 반영"],
      ["effect", "구독 시작"],
    ],
    note: "A를 읽은 뒤 구독을 시작하기 전까지의 변경은 이벤트도 받지 못하고 다시 읽지도 않아 놓칩니다",
  },
  {
    name: "useState(false) + effect",
    tone: "amber",
    steps: [
      ["렌더", "가정한 값"],
      ["커밋", "가정한 값이 화면에"],
      ["effect", "값 읽기 + 구독 + 재렌더"],
    ],
    note: "변경은 놓치지 않지만, 가정한 값이 한 번 화면에 반영되고 렌더가 1회 늘어납니다",
  },
  {
    name: "useSyncExternalStore",
    tone: "emerald",
    steps: [
      ["렌더", "getSnapshot()"],
      ["커밋", "화면 반영"],
      ["구독", "구독 후 getSnapshot() 재확인"],
    ],
    note: "구독 직후 값을 다시 비교해 달라졌으면 다시 렌더합니다. 첫 렌더는 실제 값입니다",
  },
] as const;

const toneClass = {
  rose: "border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30",
  amber: "border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30",
  emerald: "border-emerald-300 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30",
} as const;

export function SubscribeDiagram() {
  return (
    <figure className="space-y-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      {rows.map((row) => (
        <div key={row.name} className="space-y-1.5">
          <p className="text-xs font-medium">{row.name}</p>
          <div className="grid grid-cols-3 gap-2">
            {row.steps.map(([phase, action]) => (
              <div key={phase} className={`rounded border px-2 py-1.5 text-xs ${toneClass[row.tone]}`}>
                <p className="text-[10px] text-neutral-500">{phase}</p>
                <p>{action}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-neutral-500">{row.note}</p>
        </div>
      ))}
      <figcaption className="text-xs text-neutral-500">
        세 방식이 값을 읽는 시점을 비교한 도식입니다. 노란색은 주의, 빨간색은 문제, 초록색은 해결을 뜻합니다.
      </figcaption>
    </figure>
  );
}
