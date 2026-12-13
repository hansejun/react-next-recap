"use client";

import { useEffect, useRef, useState } from "react";
import { Term } from "@/components/term";
import type { DemoMetrics } from "@/app/demo/rendering/_components/perf-reporter";
import { METRIC, VARIANT, type VariantKey } from "./metric-definitions";

const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

const ITEMS = [
  { key: "htmlStart", from: "marks" },
  { key: "fcp", from: "root" },
  { key: "price", from: "marks" },
  { key: "reviews", from: "marks" },
  { key: "interactive", from: "marks" },
] as const;

/** 데모 페이지 하나를 iframe으로 띄우고, 그 페이지가 보내 주는 지표를 아래에 표시한다 */
function Frame({ variant, height }: { variant: VariantKey; height: number }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [metrics, setMetrics] = useState<DemoMetrics | null>(null);
  const src = `/demo/rendering/${VARIANT[variant].path}`;

  useEffect(() => {
    const onMessage = (event: MessageEvent<DemoMetrics>) => {
      // 이 iframe이 보낸 메시지만 받는다
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === "rendering-demo-metrics") setMetrics(event.data);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{VARIANT[variant].label}</p>
        <a href={src} target="_blank" rel="noreferrer" className="font-mono text-xs text-neutral-500 underline">
          {src}
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={VARIANT[variant].label} className="w-full bg-white" style={{ height }} />
      <dl className="grid grid-cols-3 gap-x-2 gap-y-2 border-t border-neutral-200 p-3 sm:grid-cols-5 dark:border-neutral-800">
        {ITEMS.map((item) => {
          const value = item.from === "root" ? metrics?.fcp : metrics?.marks[item.key];
          return (
            <div key={item.key}>
              <dt className="text-[11px] leading-4 text-neutral-500">
                <Term description={METRIC[item.key].description}>{METRIC[item.key].name}</Term>
              </dt>
              <dd className="font-mono text-sm tabular-nums">{value == null ? "-" : `${value}ms`}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

/**
 * 렌더링 방식 데모를 글 안에서 실행한다. 여러 개를 넘기면 나란히 놓고 한 번에 다시 불러온다.
 * 지표는 독자의 브라우저에서 측정한 값이라 글의 측정값(느린 네트워크 조건)보다 훨씬 작게 나온다.
 */
export function DemoFrame({ variants, height = 330 }: { variants: VariantKey[]; height?: number }) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">
          실제 페이지를 iframe으로 띄운 것이다. 지표는 지금 이 브라우저에서 측정한 값이다.
        </p>
        <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={`${buttonClass} shrink-0`}>
          다시 불러오기
        </button>
      </div>
      <div className={`grid gap-3 ${variants.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <Frame key={`${variant}-${reloadKey}`} variant={variant} height={height} />
        ))}
      </div>
    </div>
  );
}
