"use client";

import { useEffect, useRef, useState } from "react";
import { Term } from "@/components/term";
import type { StorageDemoMetrics } from "@/app/demo/use-sync-external-store/storage-sync/_components/reporter";
import { METRIC, VARIANT_LABEL, type Variant } from "./metrics";

function Frame({ variant, height }: { variant: Variant; height: number }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [metrics, setMetrics] = useState<StorageDemoMetrics | null>(null);
  const src = `/demo/use-sync-external-store/storage-sync/${variant}`;

  useEffect(() => {
    const onMessage = (event: MessageEvent<StorageDemoMetrics>) => {
      // 이 iframe이 보낸 메시지만 받는다
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === "storage-demo-metrics") setMetrics(event.data);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const errors = metrics?.errors ?? 0;
  const button = metrics?.stats.buttonCount;
  const badge = metrics?.stats.count;
  const mismatch = button != null && badge != null && button !== badge;

  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{VARIANT_LABEL[variant]}</p>
        <a href={src} target="_blank" rel="noreferrer" className="text-xs text-neutral-500 underline">
          다른 탭에서 열기
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={VARIANT_LABEL[variant]} className="w-full bg-white" style={{ height }} />
      <dl className="grid grid-cols-2 gap-x-2 gap-y-2 border-t border-neutral-200 p-3 dark:border-neutral-800">
        <div>
          <dt className="text-[11px] leading-4 text-neutral-500">위젯 A / 위젯 B 숫자</dt>
          <dd
            data-frame-stat="widgets"
            className={`font-mono text-sm tabular-nums ${mismatch ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {button != null ? `${button} / ${badge}` : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] leading-4 text-neutral-500">
            <Term description={METRIC.hydrationErrors.description} align="end">
              {METRIC.hydrationErrors.name}
            </Term>
          </dt>
          <dd
            data-frame-stat="hydrationErrors"
            className={`font-mono text-sm tabular-nums ${errors > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {metrics ? `${errors}건` : "-"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/**
 * localStorage 동기화 데모 페이지를 글 안에서 실행한다. 여러 개를 넘기면 나란히 놓고 한 번에 다시 불러온다.
 * iframe은 같은 출처라 localStorage를 공유한다. 두 변형은 서로 다른 키를 쓴다.
 */
export function StorageSyncFrame({ variants, height = 250 }: { variants: Variant[]; height?: number }) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">
          실제 페이지를 iframe으로 띄운 것이다. 항목을 몇 개 추가한 뒤 &quot;다시 불러오기&quot;를 눌러 보자.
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
          <Frame key={`${variant}-${reloadKey}`} variant={variant} height={height} />
        ))}
      </div>
    </div>
  );
}
