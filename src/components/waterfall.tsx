// 워터폴 도식. 같은 시간 축 위에 "한 줄에 한 가지 일"을 놓아, 무엇이 무엇을 기다렸는지 보여 준다 (Server Component).
// 값을 재는 방법과 작성 규칙, 화면 검사는 .claude/skills/waterfall/SKILL.md를 따른다.
//
// 읽는 순서대로 쌓는다: 결론(제목 옆 숫자) → 사용자가 겪는 상태 → 그 원인이 된 일들 → 번호가 붙은 설명.
// 막대에 이름과 시간을 직접 적으므로 범례가 필요 없다. 비교하는 도식끼리는 행과 축을 똑같이 맞춘다.
// 폭이 좁으면 글자를 막대 위로 옮긴다. 가로 스크롤을 쓰면 결론 시각이 화면 밖으로 밀려나기 때문이다.

export type BarTone = "wait" | "network" | "cpu";
export type PhaseTone = "blank" | "blocked" | "ready";

export interface WaterfallBar {
  from: number;
  to: number;
  label: string;
  tone: BarTone;
  /** 아래 설명(notes)과 짝을 이루는 번호 (1부터) */
  note?: number;
}

export interface WaterfallPanel {
  title: string;
  /** 이 방식의 결론이 되는 시각. 모든 행을 가로지르는 세로선으로 그린다 */
  goal: { at: number; label: string };
  /** 사용자가 겪는 상태. 빈틈없이 이어진다 */
  phases: { from: number; to: number; label: string; tone: PhaseTone }[];
  rows: { label: string; bars: WaterfallBar[] }[];
  notes: string[];
}

const BAR: Record<BarTone, string> = {
  wait: "border border-dashed border-neutral-400 text-neutral-600 dark:border-neutral-600 dark:text-neutral-400",
  network: "bg-sky-200 text-sky-950 dark:bg-sky-800 dark:text-sky-50",
  cpu: "bg-amber-300 text-amber-950 dark:bg-amber-700 dark:text-amber-50",
};

const PHASE: Record<PhaseTone, string> = {
  blank: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  blocked: "bg-rose-200 text-rose-950 dark:bg-rose-900 dark:text-rose-50",
  ready: "bg-emerald-200 text-emerald-950 dark:bg-emerald-800 dark:text-emerald-50",
};

/** 막대 안에 글자를 적는 배치(도식 폭 624px 이상)에서 시간 영역이 차지하는 최소 폭(px). 글자가 막대에 들어가는지 이 값으로 판단한다 */
const TRACK_PX = 500;
const textWidth = (text: string) => [...text].reduce((sum, char) => sum + (char > "\u00ff" ? 11 : 6.5), 12);
const formatMs = (ms: number) => `${ms.toLocaleString("ko-KR")}ms`;

export function Waterfall({
  panels,
  max,
  tickEvery,
  phaseLabel,
  axisLabel = "요청 후 시간",
  caption,
}: {
  panels: WaterfallPanel[];
  /** 시간 축의 끝 (ms) */
  max: number;
  tickEvery: number;
  /** 사용자가 겪는 상태 줄의 이름 */
  phaseLabel: string;
  /** 0이 무엇을 기준으로 한 시각인지 (예: "클릭 후 시간") */
  axisLabel?: string;
  caption: string;
}) {
  const pct = (ms: number) => `${(ms / max) * 100}%`;
  const ticks = Array.from({ length: Math.floor(max / tickEvery) + 1 }, (_, index) => index * tickEvery);

  return (
    <figure
      data-figure="waterfall"
      className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 text-xs leading-4 dark:divide-neutral-800 dark:border-neutral-800"
    >
      {panels.map((panel) => (
        <div key={panel.title} className="space-y-4 p-4">
          <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="text-sm font-semibold text-foreground">{panel.title}</span>
            <span>
              {panel.goal.label}{" "}
              <strong className="font-mono text-base tabular-nums text-foreground">{formatMs(panel.goal.at)}</strong>
            </span>
          </p>

          <div className="@container">
            <div className="relative grid gap-x-3 gap-y-1.5 @min-[624px]:grid-cols-[7rem_1fr]">
              {/* 시간 축 */}
              <span className="hidden self-end text-[11px] text-neutral-500 @min-[624px]:block">
                {axisLabel}
              </span>
              <div className="relative h-4 font-mono text-[10px] text-neutral-500">
                {ticks.map((tick) => (
                  <span
                    key={tick}
                    className={`absolute whitespace-nowrap tabular-nums ${tick === 0 ? "" : "-translate-x-1/2"}`}
                    style={{ left: pct(tick) }}
                  >
                    {tick === 0 ? "0" : `${tick / 1000}초`}
                  </span>
                ))}
              </div>

              {/* 눈금선과 결론 시각. 모든 행 뒤에 깔린다 */}
              <div aria-hidden className="pointer-events-none absolute inset-x-0 top-5 bottom-0 @min-[624px]:left-[7.75rem]">
                {ticks.map((tick) => (
                  <span
                    key={tick}
                    className="absolute inset-y-0 w-px bg-neutral-200 dark:bg-neutral-800"
                    style={{ left: pct(tick) }}
                  />
                ))}
                <span
                  className="absolute inset-y-0 border-l-2 border-emerald-600 dark:border-emerald-400"
                  style={{ left: pct(panel.goal.at) }}
                />
              </div>

              <span className="relative w-fit bg-background pr-1 font-semibold text-foreground @min-[624px]:mb-2 @min-[624px]:self-center">
                {phaseLabel}
              </span>
              <div className="relative mb-2 h-8">
                {panel.phases.map((phase) => (
                  <span
                    key={phase.from}
                    title={`${phase.label}: ${formatMs(phase.from)} ~ ${formatMs(phase.to)}`}
                    className={`absolute inset-y-0 flex items-center justify-center overflow-hidden font-medium whitespace-nowrap ${PHASE[phase.tone]}`}
                    style={{ left: pct(phase.from), width: pct(phase.to - phase.from) }}
                  >
                    {phase.label}
                  </span>
                ))}
              </div>

              {panel.rows.map((row) => (
                <Row key={row.label} row={row} max={max} pct={pct} />
              ))}
            </div>
          </div>

          <ol className="space-y-1 text-[13px] leading-5 text-neutral-600 dark:text-neutral-400">
            {panel.notes.map((note, index) => (
              <li key={note} className="flex gap-2">
                <span className="flex h-5 items-center">
                  <NoteBadge value={index + 1} />
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption className="p-4 leading-5 text-neutral-500">{caption}</figcaption>
    </figure>
  );
}

function Row({ row, max, pct }: { row: WaterfallPanel["rows"][number]; max: number; pct: (ms: number) => string }) {
  return (
    <>
      <span className="relative flex w-fit flex-wrap gap-x-2 bg-background pr-1 text-neutral-600 @min-[624px]:self-center dark:text-neutral-400">
        {row.label}
        {/* 좁은 폭: 막대에 적을 글자를 이름 옆에 모아 적는다 */}
        {row.bars.map((bar) => (
          <span key={bar.from} className="flex items-center gap-1 text-foreground @min-[624px]:hidden">
            {bar.note && <NoteBadge value={bar.note} />}
            {bar.label}
          </span>
        ))}
      </span>
      <div className="relative h-4 @min-[624px]:h-6">
        {row.bars.map((bar) => {
          const needed = textWidth(bar.label) + (bar.note ? 20 : 0);
          const px = (ms: number) => (ms / max) * TRACK_PX;
          // 막대 안에 들어가면 안에, 아니면 오른쪽, 오른쪽도 좁으면 왼쪽에 적는다
          const place = needed <= px(bar.to - bar.from) ? "inside" : needed <= px(max - bar.to) ? "right" : "left";
          const text = (
            <>
              {bar.note && <NoteBadge value={bar.note} />}
              {bar.label}
            </>
          );
          return (
            <span
              key={bar.from}
              title={`${row.label} · ${bar.label}: ${formatMs(bar.from)} ~ ${formatMs(bar.to)}`}
              className={`absolute inset-y-0.5 min-w-[3px] rounded-sm ${BAR[bar.tone]}`}
              style={{ left: pct(bar.from), width: pct(bar.to - bar.from) }}
            >
              <span
                className={`absolute inset-y-0 hidden items-center gap-1 whitespace-nowrap @min-[624px]:flex ${
                  place === "inside"
                    ? "left-1.5"
                    : `text-neutral-700 dark:text-neutral-300 ${place === "right" ? "left-full pl-1.5" : "right-full pr-1.5"}`
                }`}
              >
                {text}
              </span>
            </span>
          );
        })}
      </div>
    </>
  );
}

function NoteBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] leading-none font-semibold text-background">
      {value}
    </span>
  );
}
