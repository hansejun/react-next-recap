// 접근별로 화면이 어떤 테마로 보이는지 시간 순서로 비교하는 정적 도식.
type Segment = { label: string; width: string; tone: "wrong" | "ok" | "info" | "neutral" };

const TONE = {
  wrong: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  ok: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  info: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  neutral: "bg-neutral-100 text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
} as const;

const ROWS: { name: string; note: string; segments: Segment[] }[] = [
  {
    name: "렌더 중 읽기",
    note: "오류가 나면 서버 HTML을 버리고 다시 그립니다",
    segments: [
      { label: "기본 테마(서버 HTML)", width: "w-[34%]", tone: "wrong" },
      { label: "JS 로드", width: "w-[20%]", tone: "wrong" },
      { label: "오류, 다시 그림", width: "w-[16%]", tone: "wrong" },
      { label: "저장 테마", width: "flex-1", tone: "ok" },
    ],
  },
  {
    name: "useEffect로 옮기기",
    note: "오류는 없지만 한 번 더 그립니다",
    segments: [
      { label: "기본 테마(서버 HTML)", width: "w-[34%]", tone: "wrong" },
      { label: "JS 로드", width: "w-[20%]", tone: "wrong" },
      { label: "하이드레이션 후 effect", width: "w-[16%]", tone: "wrong" },
      { label: "저장 테마", width: "flex-1", tone: "ok" },
    ],
  },
  {
    name: "인라인 스크립트",
    note: "첫 페인트 전에 DOM을 먼저 바꿉니다",
    segments: [
      { label: "저장 테마(스크립트가 먼저 적용)", width: "w-[34%]", tone: "ok" },
      { label: "JS 로드", width: "w-[20%]", tone: "ok" },
      { label: "하이드레이션(DOM 유지)", width: "flex-1", tone: "ok" },
    ],
  },
  {
    name: "use(browser())",
    note: "서버 HTML에는 fallback만 있습니다",
    segments: [
      { label: "fallback", width: "w-[34%]", tone: "info" },
      { label: "JS 로드", width: "w-[20%]", tone: "info" },
      { label: "저장 테마", width: "flex-1", tone: "ok" },
    ],
  },
];

export function FlashTimeline() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex items-center justify-between text-[11px] text-neutral-500">
        <span>HTML 도착, 첫 페인트</span>
        <span>시간 →</span>
      </div>
      {ROWS.map((row) => (
        <div key={row.name} className="space-y-1">
          <p className="text-xs">
            <span className="font-semibold">{row.name}</span>
            <span className="text-neutral-500"> · {row.note}</span>
          </p>
          <div className="flex h-9 gap-px overflow-hidden rounded text-[11px] leading-tight">
            {row.segments.map((s) => (
              <div key={s.label} className={`flex items-center justify-center px-1 text-center ${s.width} ${TONE[s.tone]}`}>
                {s.label}
              </div>
            ))}
          </div>
        </div>
      ))}
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-500">
        <span className="text-rose-600 dark:text-rose-400">빨간 칸: 저장된 값과 다른 화면이 보이는 구간</span>
        <span className="text-sky-600 dark:text-sky-400">파란 칸: 대체 화면</span>
        <span className="text-emerald-600 dark:text-emerald-400">초록 칸: 저장된 테마</span>
      </figcaption>
    </figure>
  );
}
