"use client";

import { useEffect, useRef, useState } from "react";
import { Term } from "@/components/term";
import type { HydrationDemoMetrics } from "@/app/demo/hydration/_components/hydration-reporter";
import { METRIC } from "./metric-definitions";

/** 글 안에 띄울 데모 한 칸 */
export interface FrameItem {
  /** /demo/hydration/ 뒤의 경로. 예: "time-random/bad" */
  path: string;
  label: string;
}

/** 데모 페이지가 data-stat으로 남긴 값 중 패널에 함께 보여 줄 것 */
export interface ExtraStat {
  /** data-stat 속성 값 */
  stat: string;
  name: string;
  description: string;
}

function Frame({ item, height, extra }: { item: FrameItem; height: number; extra: ExtraStat[] }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [metrics, setMetrics] = useState<HydrationDemoMetrics | null>(null);
  const src = `/demo/hydration/${item.path}`;

  useEffect(() => {
    const onMessage = (event: MessageEvent<HydrationDemoMetrics>) => {
      // 이 iframe이 보낸 메시지만 받는다
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === "hydration-demo-metrics") setMetrics(event.data);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const rows: { key: string; name: string; description: string; value: string | null; bad?: boolean }[] = [
    {
      key: "hydrationErrors",
      ...METRIC.hydrationErrors,
      value: metrics ? `${metrics.errors}건` : null,
      bad: (metrics?.errors ?? 0) > 0,
    },
    {
      key: "discardedNodes",
      ...METRIC.discardedNodes,
      value: metrics ? `${metrics.discardedNodes}개` : null,
      bad: (metrics?.discardedNodes ?? 0) > 0,
    },
    ...extra.map((e) => ({ key: e.stat, name: e.name, description: e.description, value: metrics?.stats[e.stat] ?? null })),
  ];

  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{item.label}</p>
        <a href={src} target="_blank" rel="noreferrer" className="font-mono text-xs text-neutral-500 underline">
          {src}
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={item.label} className="w-full bg-white" style={{ height }} />
      <dl className="grid grid-cols-2 gap-x-2 gap-y-2 border-t border-neutral-200 p-3 sm:grid-cols-3 dark:border-neutral-800">
        {rows.map((row, i) => (
          <div key={row.key}>
            <dt className="text-[11px] leading-4 text-neutral-500">
              {/* 오른쪽 끝 칸의 툴팁이 화면 밖으로 나가지 않게 오른쪽 정렬한다 */}
              <Term description={row.description} align={i % 3 === 2 ? "end" : "start"}>
                {row.name}
              </Term>
            </dt>
            <dd
              data-frame-stat={row.key}
              className={`font-mono text-sm tabular-nums ${row.bad ? "text-rose-600 dark:text-rose-400" : ""}`}
            >
              {row.value ?? "-"}
            </dd>
          </div>
        ))}
      </dl>
      {metrics?.firstError && (
        <p className="border-t border-neutral-200 px-3 py-2 font-mono text-[11px] break-all text-rose-600 dark:border-neutral-800 dark:text-rose-400">
          {metrics.firstError.slice(0, 120)}
        </p>
      )}
      {metrics && metrics.discarded.length > 0 && (
        <p className="border-t border-neutral-200 px-3 py-2 text-[11px] text-neutral-500 dark:border-neutral-800">
          <Term description={METRIC.discardedAreas.description}>{METRIC.discardedAreas.name}</Term>:{" "}
          <span className="font-mono">{metrics.discarded.join(", ")}</span>
        </p>
      )}
    </div>
  );
}

/**
 * 하이드레이션 데모 페이지를 iframe으로 띄우고, 그 페이지가 보낸 결과를 아래에 표시한다.
 * 데모마다 문서가 따로라서 한 데모의 불일치가 글 전체를 다시 그리게 만들지 않는다.
 */
export function DemoFrame({
  items,
  height = 260,
  extra = [],
}: {
  items: FrameItem[];
  height?: number;
  extra?: ExtraStat[];
}) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">
          실제 페이지를 iframe으로 띄운 것이다. 결과는 지금 이 브라우저에서 하이드레이션한 값이다.
        </p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="shrink-0 rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          다시 불러오기
        </button>
      </div>
      <div className={`grid gap-3 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {items.map((item) => (
          <Frame key={`${item.path}-${reloadKey}`} item={item} height={height} extra={extra} />
        ))}
      </div>
    </div>
  );
}
