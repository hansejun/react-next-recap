import { MEASURED } from "../../_components/metric-definitions";

// '매출 차트 열기'를 누른 순간(0ms)부터 차트가 보일 때까지를 방식별로 그린 워터폴 도식.
// 막대 길이는 측정값(chartOpen)이고, 클릭 전 구간은 시간 비율이 아니라 "클릭 전에 일어난 일"을 보여 주는 자리다.

const ms = (value: string) => Number(value.replace(/[^0-9.]/g, ""));
const { static: staticImport, lazy, transitionOnly, preloadOnly, preload } = MEASURED.split;

/** 클릭 뒤 구간의 눈금 끝 (ms) */
const AXIS_MAX = 1000;
const TICKS = [0, 250, 500, 750, 1000];

type Tone = "download" | "fallback" | "keep" | "render";

const TONE_CLASS: Record<Tone, string> = {
  download: "bg-sky-400/80 dark:bg-sky-500/70",
  fallback: "bg-rose-400/80 dark:bg-rose-500/70",
  keep: "bg-emerald-400/80 dark:bg-emerald-500/70",
  render: "bg-neutral-500 dark:bg-neutral-400",
};

const LEGEND: { tone: Tone; label: string }[] = [
  { tone: "download", label: "차트 코드 내려받기·실행" },
  { tone: "fallback", label: "fallback(로딩 표시)이 보이는 시간" },
  { tone: "keep", label: "지금 화면을 유지한 채 준비 (트랜지션)" },
  { tone: "render", label: "차트 렌더" },
];

interface Row {
  name: string;
  /** 클릭 전에 일어난 일 (있으면 왼쪽 칸에 표시) */
  before?: string;
  /** 클릭 뒤 구간들. 끝 시각(ms)까지 이어 붙인다 */
  segments: { tone: Tone; until: number; label?: string }[];
  total: string;
  note: string;
}

// 렌더 자체는 수 ms라 막대에서 보이도록 최소 폭만 준다
const RENDER_MS = 6;

const ROWS: Row[] = [
  {
    name: "정적 import",
    before: "페이지 로드 때 이미 받음 (초기 JS +116KB)",
    segments: [{ tone: "render", until: ms(staticImport.chartOpen) }],
    total: staticImport.chartOpen,
    note: "코드가 이미 있으니 바로 그립니다. 대신 모든 사용자가 초기 로딩에서 이 코드를 받았습니다.",
  },
  {
    name: "lazy",
    segments: [
      { tone: "fallback", until: ms(lazy.chartOpen) - RENDER_MS, label: "클릭 후 코드 요청 → 도착할 때까지 fallback" },
      { tone: "render", until: ms(lazy.chartOpen) },
    ],
    total: lazy.chartOpen,
    note: "클릭한 뒤에야 코드를 받기 시작합니다. 그 시간이 그대로 대기 시간입니다.",
  },
  {
    name: "lazy + 트랜지션만",
    segments: [
      { tone: "keep", until: 12 },
      { tone: "fallback", until: ms(transitionOnly.chartOpen) - RENDER_MS, label: "기다려도 코드가 오지 않아 결국 fallback" },
      { tone: "render", until: ms(transitionOnly.chartOpen) },
    ],
    total: transitionOnly.chartOpen,
    note: "트랜지션이 약 12ms 기다리지만, 코드는 클릭 후에야 받기 시작했으므로 도착하지 않습니다. 처음 나타나는 경계라 스켈레톤을 보여 줍니다. lazy만 쓴 것과 같습니다.",
  },
  {
    name: "lazy + 미리 받기",
    before: "hover 때 코드 받기 시작 → 클릭 전에 끝남",
    segments: [
      { tone: "fallback", until: ms(preloadOnly.chartOpen) - RENDER_MS, label: "코드는 있지만 fallback 최소 노출" },
      { tone: "render", until: ms(preloadOnly.chartOpen) },
    ],
    total: preloadOnly.chartOpen,
    note: "lazy는 첫 렌더에서 한 번 suspend합니다. 긴급 업데이트라 fallback이 보이고, React가 한 번 보인 fallback을 약 300ms 유지합니다.",
  },
  {
    name: "lazy + 미리 받기 + startTransition",
    before: "hover 때 코드 받기 시작 → 클릭 전에 끝남",
    segments: [
      { tone: "keep", until: ms(preload.chartOpen) - RENDER_MS },
      { tone: "render", until: ms(preload.chartOpen) },
    ],
    total: preload.chartOpen,
    note: "트랜지션 렌더는 suspend해도 바로 fallback으로 바꾸지 않고 그 자리에서 잠깐 기다립니다. 코드가 이미 있으니 곧 이어서 렌더해, fallback 없이 차트를 커밋합니다.",
  },
];

const pct = (value: number) => `${(Math.min(value, AXIS_MAX) / AXIS_MAX) * 100}%`;

export function ChartOpenWaterfall() {
  return (
    <figure className="space-y-4 overflow-hidden rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-xs font-semibold">&apos;매출 차트 열기&apos; 클릭(0ms)부터 차트가 보일 때까지</p>

      {/* 눈금 */}
      <div className="grid grid-cols-[7.5rem_1fr] gap-x-3 sm:grid-cols-[9rem_6.5rem_1fr]">
        <div />
        <p className="hidden text-right text-[10px] text-neutral-500 sm:block">클릭 전</p>
        <div className="relative h-4 text-[10px] text-neutral-500">
          {TICKS.map((tick, i) => (
            <span
              key={tick}
              // 양 끝 눈금은 그림 밖으로 나가지 않게 안쪽으로 정렬하고, 좁은 화면에서는 눈금을 절반만 보인다
              className={`absolute tabular-nums ${i % 2 === 1 ? "hidden sm:inline" : ""} ${i === 0 ? "" : i === TICKS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
              style={{ left: pct(tick) }}
            >
              {tick}ms
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {ROWS.map((row) => {
          let start = 0;
          return (
            <div key={row.name} className="space-y-1">
              <div className="grid grid-cols-[7.5rem_1fr] items-center gap-x-3 sm:grid-cols-[9rem_6.5rem_1fr]">
                <p className="text-xs leading-4 font-medium">{row.name}</p>
                {/* 클릭 전 구간: 시간 비율이 아니라 무슨 일이 있었는지만 */}
                <div className="hidden h-6 items-center justify-end sm:flex">
                  {row.before && (
                    <span
                      className={`h-full w-full rounded-l ${TONE_CLASS.download} opacity-60`}
                      title={row.before}
                    />
                  )}
                </div>
                <div className="relative h-6 border-l-2 border-neutral-900 dark:border-neutral-100">
                  {/* 눈금선 */}
                  {TICKS.slice(1).map((tick) => (
                    <span
                      key={tick}
                      className="absolute inset-y-0 w-px bg-neutral-200 dark:bg-neutral-800"
                      style={{ left: pct(tick) }}
                    />
                  ))}
                  {row.segments.map((segment, i) => {
                    const left = start;
                    start = segment.until;
                    // 수 ms짜리 구간도 보이도록 최소 폭을 준다
                    const width = `max(${pct(segment.until - left)}, 4px)`;
                    return (
                      <span
                        key={i}
                        className={`absolute inset-y-0 flex items-center overflow-hidden px-1 text-[10px] whitespace-nowrap text-white ${TONE_CLASS[segment.tone]}`}
                        style={{ left: pct(left), width }}
                      >
                        {segment.label}
                      </span>
                    );
                  })}
                  <span
                    className="absolute inset-y-0 flex items-center pl-1.5 font-mono text-xs font-semibold tabular-nums"
                    style={{ left: `max(${pct(start)}, 4px)` }}
                  >
                    {row.total}
                  </span>
                </div>
              </div>
              <p className="text-[11px] leading-4 text-neutral-500 sm:pl-[17rem]">
                {row.before && <span className="text-sky-700 dark:text-sky-400">{row.before}. </span>}
                {row.note}
              </p>
            </div>
          );
        })}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-3 text-[11px] text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        {LEGEND.map((item) => (
          <li key={item.tone} className="flex items-center gap-1.5">
            <span className={`inline-block h-2.5 w-4 rounded-sm ${TONE_CLASS[item.tone]}`} />
            {item.label}
          </li>
        ))}
      </ul>
      <figcaption className="text-xs text-neutral-500">
        막대 길이는 측정값(클릭부터 차트가 보일 때까지, 5회 중앙값)입니다. 막대 안의 구간(내려받기·fallback·렌더)은 각 방식이 그 시간을
        무엇에 썼는지 보여 주며, 렌더는 수 ms라 최소 폭으로 그렸습니다. 클릭 전 구간은 시간 비율이 아니라 클릭 전에 코드를
        받아 두었다는 표시입니다.
      </figcaption>
    </figure>
  );
}
