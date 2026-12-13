import type { ReactNode } from "react";
import { Term } from "./term";

// 학습 블로그 글을 구성하는 공용 컴포넌트 모음

export function PostHeader({
  eyebrow,
  title,
  summary,
}: {
  eyebrow: string;
  title: string;
  summary: ReactNode;
}) {
  return (
    <header className="space-y-3 border-b border-neutral-200 pb-8 dark:border-neutral-800">
      <p className="text-sm text-neutral-500">{eyebrow}</p>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="leading-7 text-neutral-600 dark:text-neutral-400">{summary}</p>
    </header>
  );
}

export function Section({
  label,
  title,
  children,
}: {
  /** 섹션 머리표 (예: "문제", "해결", "성과") */
  label?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-baseline gap-3 text-xl font-semibold">
        {label && (
          <span className="rounded bg-foreground px-2 py-0.5 text-xs font-medium text-background">
            {label}
          </span>
        )}
        {title}
      </h2>
      <div className="space-y-4 leading-7 text-neutral-700 dark:text-neutral-300">{children}</div>
    </section>
  );
}

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="rounded-md border-l-4 border-neutral-400 bg-neutral-50 px-4 py-3 text-sm leading-6 dark:bg-neutral-900">
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div className="text-neutral-700 dark:text-neutral-300">{children}</div>
    </aside>
  );
}

export { CodeBlock } from "./code-block";

export interface Metric {
  name: string;
  /** 지표 의미 (지표명 hover 시 툴팁으로 표시) */
  description: string;
  before: string;
  after: string;
  /** 개선 정도 (예: "-88%") */
  change?: string;
}

/** 개선 전/후 지표 비교 표 */
export function MetricTable({
  metrics,
  beforeLabel = "개선 전",
  afterLabel = "개선 후",
}: {
  metrics: Metric[];
  beforeLabel?: string;
  afterLabel?: string;
}) {
  return (
    <div>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
          <tr>
            <th className="py-2 pr-4 font-medium">지표</th>
            <th className="py-2 pr-4 text-right font-medium">{beforeLabel}</th>
            <th className="py-2 pr-4 text-right font-medium">{afterLabel}</th>
            <th className="py-2 text-right font-medium">변화</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {metrics.map((metric) => (
            <tr key={metric.name}>
              <td className="py-3 pr-4">
                <span className="font-medium text-foreground">
                  <Term description={metric.description}>{metric.name}</Term>
                </span>
              </td>
              <td className="py-3 pr-4 text-right font-mono tabular-nums">{metric.before}</td>
              <td className="py-3 pr-4 text-right font-mono tabular-nums">{metric.after}</td>
              <td className="py-3 text-right font-mono font-semibold tabular-nums">
                {metric.change ?? "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 하위 페이지 하단의 이전/다음 글 링크 영역 */
export function PostFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="flex justify-between gap-4 border-t border-neutral-200 pt-6 text-sm dark:border-neutral-800">
      {children}
    </footer>
  );
}
