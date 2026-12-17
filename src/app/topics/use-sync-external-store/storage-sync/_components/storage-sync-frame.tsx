"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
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

  // 두 위젯이 같은 키를 읽으므로 숫자가 같아야 한다
  let tone: DemoTone = "neutral";
  if (mismatch || errors > 0) tone = "bad";
  else if (button != null && Number(button) > 0) tone = "good";
  const bad = "font-semibold text-rose-700 dark:text-rose-300";
  const good = "font-semibold text-emerald-700 dark:text-emerald-300";

  return (
    <div className={`overflow-hidden rounded-lg border ${DEMO_TONE[tone].card}`}>
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{VARIANT_LABEL[variant]}</p>
        <a href={src} target="_blank" rel="noreferrer" className="text-sm text-neutral-600 underline dark:text-neutral-400">
          다른 탭에서 열기
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={VARIANT_LABEL[variant]} className="w-full bg-white" style={{ height }} />
      <div className="space-y-3 border-t border-neutral-200 p-3 dark:border-neutral-800">
        <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
          {button == null ? (
            <span className="text-neutral-600 dark:text-neutral-400">데모를 불러오는 중입니다.</span>
          ) : mismatch ? (
            <span>
              위젯 A는 <span className={bad}>{button}개</span>인데 위젯 B는 <span className={bad}>{badge}개</span>입니다. 같은
              데이터를 읽는데 숫자가 다릅니다.
            </span>
          ) : Number(button) === 0 ? (
            <span className="text-neutral-600 dark:text-neutral-400">
              위의 &quot;즐겨찾기 추가&quot;를 눌러 보세요. 위젯 A와 B의 숫자가 같은지 여기에 알려 줍니다.
            </span>
          ) : (
            <span>
              위젯 A와 B가 모두 <span className={good}>{button}개</span>로 같습니다.
            </span>
          )}
          {errors > 0 && (
            <span>
              {" "}
              <span className={bad}>하이드레이션 오류 {errors}건</span>이 났습니다.
            </span>
          )}
        </DemoResult>
        <dl className="grid grid-cols-2 gap-x-2 gap-y-2">
          <div>
            <dt className="text-xs leading-4 text-neutral-600 dark:text-neutral-400">위젯 A / 위젯 B 숫자</dt>
            <dd
              data-frame-stat="widgets"
              className={`font-mono text-sm tabular-nums ${mismatch ? "text-rose-700 dark:text-rose-300" : ""}`}
            >
              {button != null ? `${button} / ${badge}` : "-"}
            </dd>
          </div>
          <div>
            <dt className="text-xs leading-4 text-neutral-600 dark:text-neutral-400">
              <Term description={METRIC.hydrationErrors.description} align="end">
                {METRIC.hydrationErrors.name}
              </Term>
            </dt>
            <dd
              data-frame-stat="hydrationErrors"
              className={`font-mono text-sm tabular-nums ${errors > 0 ? "text-rose-700 dark:text-rose-300" : ""}`}
            >
              {metrics ? `${errors}건` : "-"}
            </dd>
          </div>
        </dl>
      </div>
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
    <LiveDemo
      title="같은 키를 읽는 위젯 두 개"
      task="위젯 A의 '즐겨찾기 추가'를 눌러 보세요. 같은 데이터를 읽는 위젯 B의 숫자도 같이 바뀌어야 합니다. 그다음 '다시 불러오기'를 눌러 보세요."
      action={
        <DemoButton variant="quiet" onClick={() => setReloadKey((key) => key + 1)}>
          다시 불러오기
        </DemoButton>
      }
    >
      <div className={`grid gap-3 ${variants.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <Frame key={`${variant}-${reloadKey}`} variant={variant} height={height} />
        ))}
      </div>
    </LiveDemo>
  );
}
