import type { ReactNode } from "react";
import { DEMO_TONE, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { Term } from "@/components/term";
import { LANE_BAR, LANES, type TraceEntry } from "./flow-types";
import { METRIC } from "./metric-definitions";

// 렌더링 사이클 주제의 데모들이 함께 쓰는 틀 (상호작용 없음, 클라이언트 컴포넌트 안에서 사용)

/**
 * 데모 하나의 틀. 머리줄에 할 일(task)을 적고, 조작 영역과 결과를 순서대로 담는다.
 * label은 코드로 쓴 변형 이름이다 (예: setTablePeriod(next)).
 */
export function DemoCard({
  label,
  task,
  action,
  children,
}: {
  label: string;
  task: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <LiveDemo title={label} task={task} action={action}>
      {children}
    </LiveDemo>
  );
}

/** 방금 조작의 결과를 한 문장으로 알린다. 조작 전에는 무엇을 하면 되는지 적는다. 높이는 두 줄로 고정한다. */
export function ResultLine({ children }: { children: ReactNode }) {
  return <DemoResult className="min-h-[4.5rem] sm:min-h-[3.5rem]">{children}</DemoResult>;
}

/** 결과 문장 안에서 값이나 판정을 강조한다. 색과 함께 글로도 좋고 나쁨을 적는다. */
export function Emph({ tone = "neutral", children }: { tone?: DemoTone; children: ReactNode }) {
  const color = {
    neutral: "",
    good: "text-emerald-700 dark:text-emerald-300",
    bad: "text-rose-700 dark:text-rose-300",
  }[tone];
  return <strong className={`font-semibold ${color}`}>{children}</strong>;
}

export interface Stat {
  metric: keyof typeof METRIC;
  value: string | null;
  /** Playwright가 읽는 data-stat 값 */
  id: string;
  warn?: boolean;
  /** 이 값이 좋은지 나쁜지. warn이면 bad로 본다 */
  tone?: DemoTone;
}

/** 지표 이름(hover 시 설명)과 값을 칸마다 크게 보여 준다. 조작 전에는 "-"이고 높이는 변하지 않는다. */
export function StatGrid({ stats, stack = false }: { stats: Stat[]; stack?: boolean }) {
  return (
    <dl className={`grid gap-2 ${stack ? "grid-cols-1" : stats.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {stats.map((stat, index) => {
        const tone: DemoTone = stat.warn ? "bad" : (stat.tone ?? "neutral");
        return (
          <div key={stat.metric} className={`rounded-md border px-3 py-2 ${DEMO_TONE[tone].card}`}>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">
              <Term
                description={METRIC[stat.metric].description}
                align={index > 0 && index === stats.length - 1 ? "end" : "start"}
              >
                {METRIC[stat.metric].name}
              </Term>
            </dt>
            <dd data-stat={stat.id} className="font-mono text-lg font-semibold tabular-nums">
              {stat.value ?? "-"}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

const ms = (value: number) => `${value.toFixed(1)}ms`;

/** 방금 실행한 데모의 기록. 위는 시간 축, 아래는 일어난 순서다. */
export function TraceTimeline({ entries, id, rows: expectedRows = 8 }: { entries: TraceEntry[] | null; id: string; rows?: number }) {
  // 기록이 나타나도 데모 높이가 변하지 않게, 예상 줄 수만큼 자리를 미리 잡는다
  const minHeight = 130 + expectedRows * 23;
  if (!entries || entries.length === 0) {
    return (
      <p style={{ minHeight }} className="flex items-center justify-center rounded bg-neutral-50 px-3 py-4 text-center text-xs text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">
        조작하면 클릭부터 화면까지 실제로 일어난 일의 기록이 여기에 나타납니다.
      </p>
    );
  }

  const total = Math.max(...entries.map((entry) => entry.end), 1);
  // 같은 이름(렌더 조각, 프레임)은 한 줄로 묶고 횟수를 적는다
  const rows = new Map<string, { entry: TraceEntry; count: number; busy: number }>();
  for (const entry of entries) {
    const row = rows.get(entry.label);
    const busy = entry.end - entry.start;
    if (row) {
      row.count += 1;
      row.busy += busy;
    } else rows.set(entry.label, { entry, count: 1, busy });
  }

  return (
    <div data-trace={id} style={{ minHeight }}
      className="space-y-3 rounded bg-neutral-50 p-3 text-[11px] leading-5 dark:bg-neutral-900">
      <div className="space-y-1">
        {LANES.map((lane) => (
          <div key={lane.id} className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-neutral-500">{lane.label}</span>
            <div className="relative h-4 min-w-0 flex-1 overflow-hidden rounded-sm bg-neutral-200/60 dark:bg-neutral-800">
              {entries
                .filter((entry) => entry.lane === lane.id)
                .map((entry, index) => (
                  <span
                    key={index}
                    title={`${entry.label} ${ms(entry.start)}`}
                    style={{
                      left: `${Math.min((entry.start / total) * 100, 99.4)}%`,
                      width: `${((entry.end - entry.start) / total) * 100}%`,
                    }}
                    className={`absolute inset-y-0 min-w-[2px] border-r border-neutral-50 dark:border-neutral-900 ${LANE_BAR[lane.id]}`}
                  />
                ))}
            </div>
          </div>
        ))}
        <div className="flex justify-between pl-18 font-mono text-neutral-400">
          <span>0ms</span>
          <span>{ms(total)}</span>
        </div>
      </div>
      <ol className="space-y-0.5 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        {[...rows.values()].map(({ entry, count, busy }) => (
          <li key={entry.label} className="flex items-baseline gap-2">
            <span className="w-14 shrink-0 text-right font-mono tabular-nums text-neutral-400">{ms(entry.start)}</span>
            <span className={`size-2 shrink-0 rounded-full ${LANE_BAR[entry.lane]}`} />
            <span className="min-w-0">
              {entry.label}
              {count > 1 && <span className="text-neutral-500"> × {count}</span>}
              {busy >= 1 && <span className="text-neutral-500"> · {ms(busy)}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
