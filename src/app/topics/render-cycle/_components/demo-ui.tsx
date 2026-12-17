import type { ReactNode } from "react";
import { Term } from "@/components/term";
import { LANE_BAR, LANES, type TraceEntry } from "./flow-types";
import { METRIC } from "./metric-definitions";

// 렌더링 사이클 주제의 데모들이 함께 쓰는 틀 (상호작용 없음, 클라이언트 컴포넌트 안에서 사용)

export const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-900";

export function DemoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-3 rounded-md border border-neutral-200 p-4 leading-6 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{label}</p>
      {children}
    </div>
  );
}

export interface Stat {
  metric: keyof typeof METRIC;
  value: string | null;
  /** Playwright가 읽는 data-stat 값 */
  id: string;
  warn?: boolean;
}

/** 지표 이름(hover 시 설명)과 값을 나란히 보여 준다 */
export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <dl
      className={`grid gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800 ${
        stats.length >= 3 ? "grid-cols-3" : "grid-cols-2"
      }`}
    >
      {stats.map((stat, index) => (
        <div key={stat.metric}>
          <dt className="text-xs text-neutral-500">
            <Term
              description={METRIC[stat.metric].description}
              align={index > 0 && index === stats.length - 1 ? "end" : "start"}
            >
              {METRIC[stat.metric].name}
            </Term>
          </dt>
          <dd
            data-stat={stat.id}
            className={`font-mono text-sm tabular-nums ${stat.warn ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {stat.value ?? "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const ms = (value: number) => `${value.toFixed(1)}ms`;

/** 방금 실행한 데모의 기록. 위는 시간 축, 아래는 일어난 순서다. */
export function TraceTimeline({ entries, id }: { entries: TraceEntry[] | null; id: string }) {
  if (!entries || entries.length === 0) {
    return (
      <p className="rounded bg-neutral-50 px-3 py-4 text-center text-xs text-neutral-500 dark:bg-neutral-900">
        실행하면 클릭부터 화면까지의 실제 기록이 여기에 나타난다.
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
    <div data-trace={id} className="space-y-3 rounded bg-neutral-50 p-3 text-[11px] leading-5 dark:bg-neutral-900">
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
