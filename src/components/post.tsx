import { cache, type ReactNode } from "react";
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
  // "주제목: 부제목"이면 첫 ": "에서 나눠 부제목을 아랫줄에 연하게 그린다
  const separator = title.indexOf(": ");
  const main = separator === -1 ? title : title.slice(0, separator);
  const subtitle = separator === -1 ? null : title.slice(separator + 2);
  return (
    <header className="space-y-3 border-b border-neutral-200 pb-8 dark:border-neutral-800">
      <p className="text-sm text-neutral-500">{eyebrow}</p>
      <h1 className="text-[32px] leading-10 font-medium tracking-[-0.03em] sm:text-[40px] sm:leading-12">
        {main}
        {subtitle && (
          <>
            {/* 스크린 리더와 복사한 글자에서는 "주제목: 부제목"으로 이어지게 구분자를 남긴다 */}
            <span className="sr-only">: </span>
            <span className="mt-2 block text-xl leading-8 font-normal tracking-[-0.02em] text-neutral-500 sm:text-2xl sm:leading-9 dark:text-neutral-400">
              {subtitle}
            </span>
          </>
        )}
      </h1>
      <p className="leading-7 text-neutral-600 dark:text-neutral-400">{summary}</p>
    </header>
  );
}

// 제목 id를 만든다. 같은 글 안에서 제목이 겹치면 -2, -3을 붙인다.
// cache()는 요청(렌더) 하나 안에서만 공유되므로 글마다 새로 시작한다.
const usedIds = cache(() => new Set<string>());

function makeId(title: string) {
  const base =
    title
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "section";
  const used = usedIds();
  let id = base;
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
  used.add(id);
  return id;
}

// 제목 아래 본문의 간격. 직접 자식에만 적용해 Callout·데모 안의 목록과 문단은 건드리지 않는다.
// 모두 위아래 margin이라 이웃과 만나면 큰 쪽 하나로 겹친다(문단 20, 코드·도식 32, 목록 항목 8).
// 첫 자식의 위 margin은 0으로 두어 제목 바로 아래 간격이 제목의 margin으로만 정해지게 한다.
const flow =
  "[&>*]:my-5 [&>figure]:my-8 [&>ul>li]:my-2 [&>ol>li]:my-2 [&>:first-child]:mt-0 leading-7 text-neutral-700 dark:text-neutral-300";

// 고정 헤더(1280px 미만에서 56px) 뒤로 제목이 숨지 않게 하는 여백
const scrollMargin = "scroll-mt-20 xl:scroll-mt-6";

// 제목 앞의 번호(1. / 1.1)는 globals.css의 CSS counter가 붙인다. title에 번호를 직접 쓰지 않는다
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
  const id = makeId(title);
  return (
    <section>
      <h2
        id={id}
        data-toc="2"
        data-toc-title={title}
        className={`mt-12 mb-6 flex items-center gap-2 text-2xl leading-8 font-medium tracking-[-0.02em] ${scrollMargin}`}
      >
        {label && (
          <span className="shrink-0 rounded bg-foreground px-2 py-0.5 text-xs leading-4 font-medium text-background">
            {label}
          </span>
        )}
        <span>{title}</span>
      </h2>
      <div className={flow}>{children}</div>
    </section>
  );
}

/** 섹션 안의 소제목 + 설명. 소제목은 본문에 이어 쓰지 않고 한 줄을 차지하며, 설명은 그 아랫줄에서 시작한다 */
export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  const id = makeId(title);
  return (
    <div>
      <h3
        id={id}
        data-toc="3"
        data-toc-title={title}
        className={`mt-8 mb-3 flex gap-2 text-xl leading-7 font-medium tracking-[-0.01em] text-foreground ${scrollMargin}`}
      >
        <span>{title}</span>
      </h3>
      <div className={flow}>{children}</div>
    </div>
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

/**
 * 정확성 글의 성과·비교 표. 수치 대신 "해 본 일"마다 비교 대상별 결과를 문장으로 적는다.
 * 변화율 열은 없다. 열 이름은 비교 대상을 그대로 쓰고(예: "함정 코드"/"고친 코드"), 셋 이상도 된다.
 */
export function OutcomeTable({
  actionLabel = "해 본 일",
  columns,
  rows,
}: {
  /** 첫 열 이름 */
  actionLabel?: string;
  /** 비교 대상 열 이름. 두 개 이상 (예: ["함정 코드", "고친 코드"]) */
  columns: string[];
  /** 행마다 해 본 일과, 열 순서대로 결과 문장 */
  rows: { action: ReactNode; results: ReactNode[] }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
          <tr>
            <th className="w-1/5 py-2 pr-4 font-medium">{actionLabel}</th>
            {columns.map((column) => (
              <th key={column} className="py-2 pr-4 font-medium last:pr-0">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {rows.map((row, index) => (
            <tr key={index}>
              <td className="py-3 pr-4 align-top font-medium text-foreground">{row.action}</td>
              {columns.map((column, columnIndex) => (
                <td key={column} className="py-3 pr-4 align-top last:pr-0">
                  {row.results[columnIndex]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * 모든 글에 공통인 측정 환경을 접어 둔 한 줄. 펼치면 자세한 조건이 나온다.
 * 그 글에서만 다른 조건은 여기에 넣지 않고 본문 한 문장으로 쓴다.
 */
export function MeasureNote() {
  return (
    <details className="group text-xs leading-5 text-neutral-500">
      <summary className="cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden">
        <span className="mr-1 inline-block transition-transform group-open:rotate-90" aria-hidden>
          ›
        </span>
        측정 환경: 프로덕션 빌드 · Chromium · 5회 반복 중앙값
      </summary>
      <p className="mt-1 pl-3">
        macOS(Apple Silicon) 노트북에서 프로덕션 빌드(<code>next build</code> 후 <code>next start</code>)로 띄운 페이지를
        헤드리스 Chromium으로 열어 같은 조작을 5번 되풀이하고, 그 중앙값을 적었다. 한 번 할 때마다 브라우저를 새로
        열어 이전 측정의 캐시와 저장 값이 남지 않게 했다.
      </p>
    </details>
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
