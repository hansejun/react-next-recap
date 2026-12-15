// 두 페이지에서 메인 스레드가 언제 무엇을 했는지 비교하는 정적 도식 (측정값을 바탕으로 단순화)

const TOTAL = 2600;

type Kind = "wait" | "html" | "hydrate" | "slice";

const STYLE: Record<Kind, string> = {
  wait: "bg-neutral-200 dark:bg-neutral-800",
  html: "bg-sky-300 dark:bg-sky-700",
  hydrate: "bg-rose-400 dark:bg-rose-600",
  slice: "bg-emerald-400 dark:bg-emerald-600",
};

const LEGEND: { kind: Kind; label: string }[] = [
  { kind: "wait", label: "HTML을 기다림 (빈 화면)" },
  { kind: "html", label: "HTML 도착·표시" },
  { kind: "hydrate", label: "한 번에 하는 하이드레이션 (Long Task)" },
  { kind: "slice", label: "나눠서 하는 하이드레이션" },
];

interface Bar {
  from: number;
  to: number;
  kind: Kind;
}

interface Row {
  title: string;
  bars: Bar[];
  /** 좋아요 버튼이 동작하기 시작한 시각 */
  interactive: number;
  note: string;
}

const ROWS: Row[] = [
  {
    title: "Suspense 없음",
    bars: [
      { from: 0, to: 1120, kind: "wait" },
      { from: 1120, to: 1170, kind: "html" },
      { from: 2080, to: 2420, kind: "hydrate" },
    ],
    interactive: 2422,
    note: "HTML이 1.1초에 한 번에 오고, JS를 받은 뒤 페이지 전체를 340ms 동안 한 번에 하이드레이션한다. 버튼은 그 끝에야 동작한다.",
  },
  {
    title: "Suspense 경계",
    bars: [
      { from: 0, to: 518, kind: "wait" },
      { from: 518, to: 560, kind: "html" },
      { from: 1160, to: 1200, kind: "html" },
      { from: 1380, to: 1439, kind: "hydrate" },
      { from: 1450, to: 1510, kind: "slice" },
      { from: 1530, to: 1590, kind: "slice" },
      { from: 1610, to: 1670, kind: "slice" },
      { from: 1690, to: 1789, kind: "slice" },
    ],
    interactive: 1439,
    note: "셸이 0.5초에 먼저 온다. 셸을 하이드레이션해 버튼이 먼저 동작하고, 댓글은 조각조각 하이드레이션하며 사이사이 입력을 처리한다.",
  },
];

const pct = (ms: number) => `${(ms / TOTAL) * 100}%`;

export function HydrationTimeline() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      {ROWS.map((row) => (
        <div key={row.title} className="space-y-2">
          <p className="text-sm font-semibold">{row.title}</p>
          <div className="relative mt-6 h-7 rounded bg-neutral-50 dark:bg-neutral-900">
            {row.bars.map((bar) => (
              <span
                key={`${bar.from}-${bar.kind}`}
                className={`absolute top-1 bottom-1 rounded-sm ${STYLE[bar.kind]}`}
                style={{ left: pct(bar.from), width: pct(bar.to - bar.from) }}
              />
            ))}
            <span className="absolute -top-1 -bottom-1 w-0.5 bg-foreground" style={{ left: pct(row.interactive) }} />
            <span
              className="absolute -top-5 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-neutral-500"
              style={{ left: pct(row.interactive) }}
            >
              버튼 동작 {row.interactive.toLocaleString()}ms
            </span>
          </div>
          <p className="text-xs leading-5 text-neutral-500">{row.note}</p>
        </div>
      ))}
      <div className="flex justify-between font-mono text-[10px] text-neutral-400">
        <span>0ms</span>
        <span>1,300ms</span>
        <span>2,600ms</span>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        {LEGEND.map((item) => (
          <span key={item.kind} className="flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-sm ${STYLE[item.kind]}`} />
            {item.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
