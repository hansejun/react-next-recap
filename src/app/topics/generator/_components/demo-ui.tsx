import type { ReactNode } from "react";
import { Term } from "@/components/term";
import { METRIC } from "./metric-definitions";

// 제너레이터 주제의 데모들이 함께 쓰는 틀 (상호작용 없음, 클라이언트 컴포넌트 안에서 사용)

export const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-900";

export function DemoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500 [overflow-wrap:anywhere]">{label}</p>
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
      className={`grid gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800 ${
        stats.length >= 3 ? "grid-cols-3" : "grid-cols-2"
      }`}
    >
      {stats.map((stat) => (
        <div key={stat.metric}>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC[stat.metric].description}>{METRIC[stat.metric].name}</Term>
          </dt>
          <dd
            data-stat={stat.id}
            className={`font-mono tabular-nums ${stat.warn ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {stat.value ?? "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export const fmt = (n: number) => n.toLocaleString("ko-KR");
