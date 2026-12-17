import type { ReactNode } from "react";
import { DEMO_TONE, DemoResult, type DemoTone } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC } from "./metric-definitions";

// Suspense 주제의 조작형 데모들이 함께 쓰는 결과 영역 (상호작용 없음)

/** 결과 문장 안에서 값이나 판정을 강조한다. 색과 함께 글로도 좋고 나쁨을 적는다. */
export function Emph({ tone = "neutral", children }: { tone?: DemoTone; children: ReactNode }) {
  const color = {
    neutral: "",
    good: "text-emerald-700 dark:text-emerald-300",
    bad: "text-rose-700 dark:text-rose-300",
  }[tone];
  return <strong className={`font-semibold ${color}`}>{children}</strong>;
}

/**
 * 방금 조작의 결과 한 문장. 조작 전에는 무엇을 하면 되는지 적는다.
 * 문장이 바뀌어도 높이가 변하지 않게 최소 높이를 둔다. 두 칸으로 나란히 놓이는 좁은 데모는 narrow를 쓴다.
 */
export function ResultLine({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return <DemoResult className={narrow ? "min-h-[8.5rem]" : "min-h-[6.5rem] sm:min-h-[5rem]"}>{children}</DemoResult>;
}

/** 조작 전에 보이는 안내 문장의 색 */
export function Hint({ children }: { children: ReactNode }) {
  return <span className="text-neutral-600 dark:text-neutral-400">{children}</span>;
}

export interface StatItem {
  metric: keyof typeof METRIC;
  value: string | null;
  /** Playwright가 읽는 data 속성 (예: { "data-hidden": "plain" }) */
  attr: Record<string, string>;
  tone?: DemoTone;
}

/** 지표 이름(hover 시 설명)과 값을 칸마다 크게 보여 준다. 조작 전에는 "-"이고 높이는 변하지 않는다. */
export function StatTiles({ items }: { items: StatItem[] }) {
  return (
    <dl className={`grid gap-2 ${items.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {items.map((item, index) => (
        <div key={item.metric} className={`rounded-md border px-3 py-2 ${DEMO_TONE[item.tone ?? "neutral"].card}`}>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC[item.metric].description} align={index > 0 && index === items.length - 1 ? "end" : "start"}>
              {METRIC[item.metric].name}
            </Term>
          </dt>
          <dd {...item.attr} className="font-mono text-lg font-semibold tabular-nums">
            {item.value ?? "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
