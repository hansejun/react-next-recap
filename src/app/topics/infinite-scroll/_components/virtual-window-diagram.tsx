// 전부 렌더링 vs 가상화: 같은 목록에서 DOM에 실제로 존재하는 항목을 비교한다 (정적 도식)

type RowKind = "visible" | "offscreen" | "overscan" | "skipped";

const STYLE: Record<RowKind, string> = {
  visible: "bg-sky-500",
  offscreen: "bg-rose-400",
  overscan: "bg-amber-400",
  skipped: "border border-dashed border-neutral-300 dark:border-neutral-700",
};

const LEGEND: { kind: RowKind; label: string }[] = [
  { kind: "visible", label: "화면에 보이는 항목" },
  { kind: "offscreen", label: "화면 밖인데 DOM에 남은 항목" },
  { kind: "overscan", label: "여유분(overscan)" },
  { kind: "skipped", label: "렌더하지 않은 항목 (높이만 확보)" },
];

const ROW_COUNT = 16;
// 화면(뷰포트)에 걸친 행 범위
const VIEW_START = 6;
const VIEW_END = 9;

function kindOf(index: number, virtualized: boolean): RowKind {
  if (index >= VIEW_START && index <= VIEW_END) return "visible";
  if (!virtualized) return "offscreen";
  if (index === VIEW_START - 1 || index === VIEW_END + 1) return "overscan";
  return "skipped";
}

function Column({ title, note, virtualized }: { title: string; note: string; virtualized: boolean }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{title}</p>
      <div className="relative space-y-1 px-3">
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          <div key={index} className={`h-3 rounded-sm ${STYLE[kindOf(index, virtualized)]}`} />
        ))}
        {/* 뷰포트 테두리: 행 높이 12px + 간격 4px = 16px */}
        <div
          className="pointer-events-none absolute inset-x-0 rounded border-2 border-foreground"
          style={{ top: VIEW_START * 16 - 4, height: (VIEW_END - VIEW_START + 1) * 16 + 4 }}
        >
          <span className="absolute -top-2.5 right-2 bg-background px-1 text-[10px] leading-4 text-neutral-500">
            화면
          </span>
        </div>
      </div>
      <p className="text-xs text-neutral-500">{note}</p>
    </div>
  );
}

export function VirtualWindowDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid gap-8 sm:grid-cols-2">
        <Column
          title="전부 렌더링"
          note="불러온 만큼 DOM이 쌓입니다. 600개를 불러오면 600개가 모두 DOM에 있습니다."
          virtualized={false}
        />
        <Column
          title="가상화"
          note="화면 근처만 DOM에 둡니다. 600개를 불러와도 DOM에는 10여 개뿐입니다."
          virtualized
        />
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
