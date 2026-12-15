"use client";

import { useEffect, useRef, useState } from "react";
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

/** 데모 페이지 하나를 iframe으로 띄우고, 그 페이지가 보내 주는 지표를 아래에 표시한다 */
function Frame({ variant, height, kind }: { variant: FrameVariant; height: number; kind: keyof typeof ITEMS }) {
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
    <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{FRAME_LABEL[variant]}</p>
        <a href={src} target="_blank" rel="noreferrer" className="font-mono text-xs text-neutral-500 underline">
          {src}
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={FRAME_LABEL[variant]} className="w-full bg-white" style={{ height }} />
      <dl className="grid grid-cols-3 gap-x-2 gap-y-2 border-t border-neutral-200 p-3 dark:border-neutral-800">
        {ITEMS[kind].map((item) => {
          const value = metrics ? item.read(metrics) : null;
          return (
            <div key={item.key}>
              <dt className="text-[11px] leading-4 text-neutral-500">
                <Term description={METRIC[item.key].description}>{METRIC[item.key].name}</Term>
              </dt>
              <dd className="font-mono text-sm tabular-nums">{value ?? "-"}</dd>
            </div>
          );
        })}
      </dl>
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

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">
          실제 페이지를 iframe으로 띄운 것이다. 지표는 지금 이 브라우저에서 측정한 값이다.
        </p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="shrink-0 rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          다시 불러오기
        </button>
      </div>
      <div className={`grid gap-3 ${variants.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <Frame key={`${variant}-${reloadKey}`} variant={variant} kind={kind} height={height} />
        ))}
      </div>
    </div>
  );
}
