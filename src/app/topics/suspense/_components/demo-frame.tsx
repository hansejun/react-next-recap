"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import type { SuspenseDemoMetrics } from "@/app/demo/suspense/_components/perf-reporter";
import { METRIC } from "./metric-definitions";

export type FrameVariant = "static-import" | "lazy-import" | "lazy-transition" | "lazy-preload" | "hydration-blocking" | "hydration-streaming";

export const FRAME_LABEL: Record<FrameVariant, string> = {
  "static-import": "정적 import",
  "lazy-import": "lazy + Suspense",
  "lazy-transition": "lazy + Suspense + 트랜지션만",
  "lazy-preload": "lazy + Suspense + 미리 받기",
  "hydration-blocking": "Suspense 없음",
  "hydration-streaming": "Suspense 경계",
};

type Item = { key: keyof typeof METRIC; read: (m: SuspenseDemoMetrics) => string | null };

const ms = (value: number | undefined) => (value == null ? null : `${value}ms`);

// 데모 종류별로 패널에 보여 줄 지표
const ITEMS: Record<"split" | "hydration", Item[]> = {
  split: [
    { key: "jsBytes", read: (m) => (m.jsBytes ? `${(m.jsBytes / 1024).toFixed(1)}KB` : null) },
    { key: "interactive", read: (m) => ms(m.marks.interactive) },
    {
      key: "chartOpen",
      read: (m) => (m.marks.chart != null && m.marks.chartClick != null ? `${m.marks.chart - m.marks.chartClick}ms` : null),
    },
    {
      key: "fallbackShown",
      // 스켈레톤(data-mark="chartFallback")이 DOM에 들어온 적이 있는지와, 차트로 바뀌기까지 걸린 시간
      read: (m) =>
        m.marks.chart == null
          ? null
          : m.marks.chartFallback == null
            ? "안 보임"
            : `${m.marks.chart - m.marks.chartFallback}ms`,
    },
  ],
  hydration: [
    { key: "htmlStart", read: (m) => ms(m.marks.htmlStart) },
    { key: "comments", read: (m) => ms(m.marks.comments) },
    { key: "interactive", read: (m) => ms(m.marks.interactive) },
    { key: "commentsHydrated", read: (m) => ms(m.marks.commentsHydrated) },
    { key: "longTask", read: (m) => (m.longestTask ? `${m.longestTask}ms` : "0ms") },
  ],
};

const TASK: Record<keyof typeof ITEMS, { single: string; pair: string }> = {
  split: {
    single: "아래 페이지의 '매출 차트 열기'를 눌러 보세요. 처음 받은 JS 크기와, 누른 뒤 차트가 나타나기까지의 시간을 확인하세요.",
    pair: "두 페이지에서 같은 '매출 차트 열기'를 눌러 비교해 보세요.",
  },
  hydration: {
    single: "'다시 불러오기'를 누르고, 페이지가 뜨자마자 ♥ 좋아요를 눌러 보세요. 눌러도 숫자가 오르지 않는 구간이 있는지 보세요.",
    pair: "'다시 불러오기'를 누르고 두 페이지에서 ♥ 좋아요를 바로 눌러 보세요. 숫자가 어느 쪽에서 먼저 오르기 시작하는지 보세요.",
  },
};

const bold = "font-semibold";
const GOOD = "text-emerald-700 dark:text-emerald-300";
const BAD = "text-rose-700 dark:text-rose-300";

/** 지표를 읽어 지금 화면에서 일어난 일을 한 문장으로 알린다. 조작 전에는 무엇을 하면 되는지 적는다. */
function summarize(kind: keyof typeof ITEMS, m: SuspenseDemoMetrics | null): ReactNode {
  const waiting = <span className="text-neutral-600 dark:text-neutral-400">페이지를 불러오는 중입니다...</span>;
  if (!m || m.marks.interactive == null) return waiting;
  if (kind === "split") {
    const kb = m.jsBytes ? `${(m.jsBytes / 1024).toFixed(1)}KB` : "-";
    const clicked = m.marks.chartClick;
    if (clicked == null) {
      return (
        <>
          처음 내려받은 JS는 <strong className={bold}>{kb}</strong>이고 버튼은 {m.marks.interactive}ms 뒤부터 동작합니다. 위
          페이지의 <strong className={bold}>&apos;매출 차트 열기&apos;</strong>를 눌러 보세요.
        </>
      );
    }
    if (m.marks.chart == null) return waiting;
    const open = m.marks.chart - clicked;
    const fallback = m.marks.chartFallback == null ? null : m.marks.chart - m.marks.chartFallback;
    return (
      <>
        버튼을 누르고 <strong className={bold}>{open}ms 뒤에 차트</strong>가 나타났습니다.{" "}
        {fallback == null ? "로딩 스켈레톤은 보이지 않았습니다." : `로딩 스켈레톤은 ${fallback}ms 동안 보였습니다.`}
      </>
    );
  }
  const { interactive, comments } = m.marks;
  if (comments == null) {
    return (
      <>
        ♥ 좋아요 버튼은 {interactive}ms부터 동작합니다. 댓글은 아직 도착하지 않았습니다.
      </>
    );
  }
  const gap = interactive - comments;
  if (gap > 0) {
    return (
      <>
        댓글은 {comments}ms에 보였지만 ♥ 좋아요는 <strong className={`${bold} ${BAD}`}>{gap}ms 뒤인 {interactive}ms에야 동작했습니다.</strong>{" "}
        그동안 눌러도 반응하지 않습니다.
      </>
    );
  }
  return (
    <>
      ♥ 좋아요가 댓글(<span>{comments}ms</span>)보다 먼저 <strong className={`${bold} ${GOOD}`}>{interactive}ms부터 동작했습니다.</strong>{" "}
      댓글이 보일 때는 이미 버튼이 동작했습니다.
    </>
  );
}

/** 데모 페이지 하나를 iframe으로 띄우고, 그 페이지가 보내 주는 지표를 아래에 표시한다 */
function Frame({ variant, height, kind, pair }: { variant: FrameVariant; height: number; kind: keyof typeof ITEMS; pair: boolean }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [metrics, setMetrics] = useState<SuspenseDemoMetrics | null>(null);
  const src = `/demo/suspense/${variant}`;

  useEffect(() => {
    const onMessage = (event: MessageEvent<SuspenseDemoMetrics>) => {
      // 이 iframe이 보낸 메시지만 받는다
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === "suspense-demo-metrics") setMetrics(event.data);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div className="min-w-0 overflow-hidden rounded-md border border-neutral-300 dark:border-neutral-700">
      <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-900">
        <p className="text-sm font-semibold text-foreground">{FRAME_LABEL[variant]}</p>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs text-neutral-600 underline dark:text-neutral-400"
        >
          새 탭에서 열기
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={FRAME_LABEL[variant]} className="w-full bg-white" style={{ height }} />
      <div className="space-y-3 border-t border-neutral-200 p-3 dark:border-neutral-800">
        <DemoResult className={pair ? "min-h-32 sm:min-h-28" : "min-h-[4.5rem]"}>{summarize(kind, metrics)}</DemoResult>
        <dl className="grid grid-cols-3 gap-2">
          {ITEMS[kind].map((item) => {
            const value = metrics ? item.read(metrics) : null;
            return (
              <div key={item.key} className="rounded-md border border-neutral-300 px-2 py-1.5 dark:border-neutral-700">
                <dt className="text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">
                  <Term description={METRIC[item.key].description}>{METRIC[item.key].name}</Term>
                </dt>
                <dd className="font-mono text-sm font-semibold tabular-nums">{value ?? "-"}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}

/**
 * Suspense 데모 페이지를 글 안에서 실행한다. 여러 개를 넘기면 나란히 놓고 한 번에 다시 불러온다.
 * 지표는 독자의 브라우저에서 측정한 값이라 글의 측정값(느린 네트워크·CPU 조건)보다 작게 나온다.
 */
export function DemoFrame({
  variants,
  kind,
  height = 330,
}: {
  variants: FrameVariant[];
  kind: keyof typeof ITEMS;
  height?: number;
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const pair = variants.length > 1;
  // 오른쪽 페이지가 미리 받기를 쓰면 마우스를 올리는 조작을 함께 안내한다
  const task = variants.includes("lazy-preload")
    ? "두 페이지에서 같은 '매출 차트 열기'를 눌러 비교해 보세요. 오른쪽 페이지는 먼저 버튼에 마우스를 올렸다가 누르세요."
    : TASK[kind][pair ? "pair" : "single"];
  const reload = (
    <DemoButton variant={kind === "hydration" ? "primary" : "quiet"} onClick={() => setReloadKey((key) => key + 1)}>
      다시 불러오기
    </DemoButton>
  );

  return (
    <LiveDemo title={variants.map((variant) => FRAME_LABEL[variant]).join(" · ")} task={task} action={reload}>
      <div className={`grid gap-3 ${pair ? "lg:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <Frame key={`${variant}-${reloadKey}`} variant={variant} kind={kind} height={height} pair={pair} />
        ))}
      </div>
      <p className="text-xs leading-5 text-neutral-600 dark:text-neutral-400">
        실제 페이지를 iframe으로 띄운 것이고, 수치는 지금 이 브라우저에서 잰 값입니다. 글에 적힌 측정값보다 작게 나옵니다.
      </p>
    </LiveDemo>
  );
}
