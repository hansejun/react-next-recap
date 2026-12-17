import type { ReactNode } from "react";
import { DEMO_TONE, DemoResult, type DemoTone } from "@/components/live-demo";
import { Term } from "@/components/term";
import { METRIC } from "./metric-definitions";

// 제너레이터 주제의 데모들이 함께 쓰는 부품 (상호작용 없음, 클라이언트 컴포넌트 안에서 사용)
// 틀(LiveDemo)과 버튼(DemoButton), 의미 색(DEMO_TONE)은 공용 src/components/live-demo.tsx를 쓴다.

export const fmt = (n: number) => n.toLocaleString("ko-KR");

const TONE_LABEL: Record<DemoTone, string> = { good: "좋음", bad: "문제", neutral: "안내" };

/**
 * 조작 결과를 한 줄로 알린다. 색만으로 구분하지 않도록 "좋음 / 문제 / 안내" 글을 함께 적는다.
 * 높이가 조작 전후에 거의 변하지 않도록 최소 높이를 둔다.
 */
export function Verdict({ tone, children }: { tone: DemoTone; children: ReactNode }) {
  return (
    <DemoResult className="min-h-40 sm:min-h-28">
      <span className={`mr-2 inline-block rounded px-1.5 text-xs leading-5 font-semibold ${DEMO_TONE[tone].pill}`}>
        {TONE_LABEL[tone]}
      </span>
      {children}
    </DemoResult>
  );
}

/** 지금 어떤 상태인지 알려 주는 작은 표시. 실행 중에는 점이 깜박인다(opacity 애니메이션이라 메인 스레드를 쓰지 않는다). */
export function StatusPill({ state, labels }: { state: "idle" | "running" | "done"; labels: [string, string, string] }) {
  const index = { idle: 0, running: 1, done: 2 }[state];
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs leading-5 font-medium ${
        state === "running"
          ? "bg-foreground text-background"
          : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
      }`}
    >
      {state === "running" && <span aria-hidden className="size-1.5 rounded-full bg-current motion-safe:animate-pulse" />}
      {labels[index]}
    </span>
  );
}

/** 막대 하나로 "얼마나 찼나"를 보여 준다. 글(label, valueText)이 주고 막대는 보조다. */
export function Meter({
  label,
  valueText,
  ratio,
  tone = "neutral",
}: {
  label: string;
  valueText: string;
  /** 0~1 */
  ratio: number;
  tone?: DemoTone;
  /** 값이 줄바꿈될 때 높이가 변하지 않도록 값 칸에 줄 수만큼 높이를 잡아 둔다 */
  lines?: 1 | 2;
}) {
  const fill = { neutral: "bg-neutral-500", good: "bg-emerald-600 dark:bg-emerald-500", bad: "bg-rose-600 dark:bg-rose-500" }[tone];
  const percent = Math.min(100, Math.max(0, ratio * 100));
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="text-neutral-700 dark:text-neutral-300">{label}</span>
        <span className="font-mono tabular-nums font-medium">{valueText}</span>
      </div>
      <div aria-hidden className="h-2 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
        <div className={`h-full ${fill}`} style={{ width: `${percent > 0 ? Math.max(percent, 1) : 0}%` }} />
      </div>
    </div>
  );
}

export interface Stat {
  metric: keyof typeof METRIC;
  value: string | null;
  /** Playwright가 읽는 data-stat 값 */
  id: string;
  tone?: DemoTone;
  /** 값이 줄바꿈될 때 높이가 변하지 않도록 값 칸에 줄 수만큼 높이를 잡아 둔다 */
  lines?: 1 | 2;
}

/** 지표 이름(hover 시 설명)과 값을 카드로 보여 준다. tone이 있으면 카드 색이 바뀐다. */
export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
      {stats.map((stat, index) => (
        <div
          key={stat.metric}
          className={`rounded-md border px-3 py-2 motion-safe:transition-colors ${DEMO_TONE[stat.tone ?? "neutral"].card}`}
        >
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            {/* 오른쪽 카드의 설명이 틀 밖으로 잘리지 않게 오른쪽 끝에 맞춘다 */}
            <Term description={METRIC[stat.metric].description} align={index >= Math.ceil(stats.length / 2) ? "end" : "start"}>{METRIC[stat.metric].name}</Term>
          </dt>
          <dd
            data-stat={stat.id}
            className={`mt-0.5 font-mono text-base leading-6 font-semibold tabular-nums break-keep ${stat.lines === 2 ? "min-h-12" : ""}`}
          >
            {stat.value ?? "-"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** 결과 목록·샘플처럼 보조로 읽는 글. 높이를 고정해 조작 전후에 흔들리지 않게 한다. */
export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-neutral-600 dark:text-neutral-400">{label}</p>
      <div className="min-h-[4.75rem] rounded-md bg-neutral-100 px-3 py-2 font-mono text-xs leading-5 text-neutral-700 [overflow-wrap:anywhere] dark:bg-neutral-900 dark:text-neutral-300">
        {children}
      </div>
    </div>
  );
}
