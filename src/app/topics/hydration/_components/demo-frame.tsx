"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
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

/** iframe 페이지의 하이드레이션 결과를 한 문장으로 알린다. 표시가 바뀌어도 높이가 변하지 않게 최소 높이를 둔다. */
function FrameResult({ metrics }: { metrics: HydrationDemoMetrics | null }) {
  const failed = metrics !== null && (metrics.errors > 0 || metrics.discardedNodes > 0);
  const tone = metrics === null ? "neutral" : failed ? "bad" : "good";
  const badge = metrics === null ? "측정 중" : failed ? `오류 ${metrics.errors}건` : "오류 없음";
  const text =
    metrics === null
      ? "페이지가 하이드레이션되면 결과가 여기에 나옵니다."
      : failed
        ? metrics.discardedNodes > 0
          ? `서버 HTML이 맞지 않아 서버가 그린 요소 ${metrics.discardedNodes}개를 버리고 브라우저에서 다시 만들었습니다.`
          : "서버 HTML과 브라우저의 첫 렌더 결과가 맞지 않았습니다."
        : "서버가 보낸 HTML을 그대로 이어받았습니다. 버려진 요소가 없습니다.";
  return (
    <DemoResult className="min-h-[8.5rem] rounded-none sm:min-h-[5rem] border-x-0 border-b-0">
      <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE[tone].pill}`}>
        {badge}
      </span>
      {text}
    </DemoResult>
  );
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

  const rows: {
    key: string;
    name: string;
    description: string;
    value: string | null;
    bad?: boolean;
  }[] = [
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
    ...extra.map((e) => ({
      key: e.stat,
      name: e.name,
      description: e.description,
      value: metrics?.stats[e.stat] ?? null,
    })),
  ];

  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
      <div className="border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{item.label}</p>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="block truncate font-mono text-xs text-neutral-600 underline dark:text-neutral-400"
        >
          {src}
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={item.label} className="w-full bg-white" style={{ height }} />
      <FrameResult metrics={metrics} />
      <dl className="grid grid-cols-2 gap-x-2 gap-y-2 border-t border-neutral-200 p-3 sm:grid-cols-3 dark:border-neutral-800">
        {rows.map((row, i) => (
          <div key={row.key}>
            <dt className="text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">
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
      {/* 오류가 없을 때도 같은 높이를 차지해, 결과가 도착해도 아래 글이 밀리지 않게 한다 */}
      <div className="min-h-24 space-y-1 border-t border-neutral-200 px-3 py-2 text-[11px] leading-4 dark:border-neutral-800">
        {metrics?.firstError ? (
          <p className="line-clamp-2 font-mono break-all text-rose-700 dark:text-rose-400">
            {metrics.firstError.slice(0, 120)}
          </p>
        ) : (
          <p className="text-neutral-600 dark:text-neutral-400">오류가 나면 React가 보고한 메시지가 여기에 나옵니다.</p>
        )}
        {metrics && metrics.discarded.length > 0 && (
          <p className="text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.discardedAreas.description}>{METRIC.discardedAreas.name}</Term>:{" "}
            <span className="font-mono">{metrics.discarded.join(", ")}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * 하이드레이션 데모 페이지를 iframe으로 띄우고, 그 페이지가 보낸 결과를 아래에 표시한다.
 * 데모마다 문서가 따로라서 한 데모의 불일치가 글 전체를 다시 그리게 만들지 않는다.
 * - task: 독자가 할 일 한 문장 (머리줄에 나온다)
 * - interact: 첫 할 일이 페이지 안쪽 조작(입력, 버튼)이면 true. 이때 "다시 불러오기"는 강조하지 않는다.
 */
export function DemoFrame({
  items,
  task,
  interact = false,
  height = 260,
  extra = [],
}: {
  items: FrameItem[];
  task: string;
  interact?: boolean;
  height?: number;
  extra?: ExtraStat[];
}) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <LiveDemo
      task={task}
      action={
        <DemoButton variant={interact ? "outline" : "primary"} onClick={() => setReloadKey((key) => key + 1)}>
          다시 불러오기
        </DemoButton>
      }
    >
      <div className={`grid gap-3 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {items.map((item) => (
          <Frame key={`${item.path}-${reloadKey}`} item={item} height={height} extra={extra} />
        ))}
      </div>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        iframe에 실제 데모 페이지를 띄웠습니다. 결과는 지금 이 브라우저에서 하이드레이션한 값입니다.
      </p>
    </LiveDemo>
  );
}
