"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import type { DemoMetrics } from "@/app/demo/rendering/_components/perf-reporter";
import { METRIC, VARIANT, type VariantKey } from "./metric-definitions";

/** 결과 문장의 종류. speed: 빈 화면 시간 / freshness: 가격 데이터의 나이 / both: 둘 다 */
type ResultMode = "speed" | "freshness" | "both";

const ITEMS = [
  { key: "htmlStart", from: "marks" },
  { key: "fcp", from: "root" },
  { key: "price", from: "marks" },
  { key: "reviews", from: "marks" },
  { key: "interactive", from: "marks" },
] as const;

/** 측정값을 "빈 화면을 본 시간 → 모두 채워진 시각 → 버튼이 눌리는 시각" 한 문단으로 풀어 쓴다. 높이가 변하지 않게 최소 높이를 둔다. */
function SpeedText({ metrics }: { metrics: DemoMetrics | null }) {
  const num = "mx-0.5 font-mono text-base font-semibold tabular-nums";
  const fcp = metrics?.fcp ?? null;
  // 리뷰가 가장 느린 데이터다. 아직 도착하지 않았으면 "모두 채워진 시각"을 말할 수 없다.
  const reviewsArrived = metrics?.marks.reviews != null;
  const complete = metrics ? Math.max(metrics.marks.reviews ?? 0, metrics.marks.price ?? 0) : 0;
  const interactive = metrics?.marks.interactive ?? null;
  return (
    <>
      {metrics === null || fcp === null ? (
        <span className="text-neutral-600 dark:text-neutral-400">
          페이지가 다 그려지면 빈 화면을 본 시간과 내용이 채워진 시각이 여기에 나옵니다.
        </span>
      ) : (
        <>
          <span className="whitespace-nowrap">
            빈 화면을 본 시간<span className={num}>{fcp}</span>ms.
          </span>{" "}
          {!reviewsArrived ? (
            <span className="text-neutral-600 dark:text-neutral-400">리뷰가 아직 도착하지 않았습니다.</span>
          ) : complete - fcp >= 200 ? (
            <span>
              그 뒤 <span className={num}>{complete - fcp}</span>ms 동안은 일부만 채워진 화면이었고, 모든 내용은{" "}
              <span className={num}>{complete}</span>ms에 채워졌습니다.
            </span>
          ) : (
            <span>
              첫 화면에 내용이 모두 채워져 있었습니다(
              <span className={num}>{complete}</span>ms).
            </span>
          )}{" "}
          {!reviewsArrived ? null : interactive !== null ? (
            <span>
              장바구니 담기 버튼은 <span className={num}>{interactive}</span>
              ms부터 눌립니다.
            </span>
          ) : (
            <span className="text-neutral-600 dark:text-neutral-400">
              버튼이 눌리게 되는 시각은 아직 측정되지 않았습니다.
            </span>
          )}
        </>
      )}
    </>
  );
}

/** iframe 안 가격 데이터의 나이와 최신 여부. 같은 출처라서 부모가 읽을 수 있다(읽기만 하고 바꾸지 않는다). */
interface Freshness {
  age: number;
  stale: boolean;
}

function FreshnessText({ fresh }: { fresh: Freshness | null }) {
  if (fresh === null) {
    return (
      <span className="text-neutral-600 dark:text-neutral-400">가격 데이터가 언제 만들어졌는지 확인하는 중입니다.</span>
    );
  }
  const pill = fresh.stale ? DEMO_TONE.bad.pill : DEMO_TONE.good.pill;
  return (
    <>
      <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${pill}`}>
        {fresh.stale ? "낡은 가격" : "최신 가격"}
      </span>
      화면의 가격은 <span className="mx-0.5 font-mono text-base font-semibold tabular-nums">{fresh.age}</span>초 전에
      만든 데이터이고, 지금 실제 가격과 {fresh.stale ? "다릅니다." : "같습니다."}
    </>
  );
}

function FrameResult({
  mode,
  metrics,
  fresh,
}: {
  mode: ResultMode;
  metrics: DemoMetrics | null;
  fresh: Freshness | null;
}) {
  const minHeight = { speed: "min-h-[7rem]", freshness: "min-h-[5rem]", both: "min-h-[11rem]" }[mode];
  return (
    <DemoResult className={`${minHeight} space-y-2 rounded-none border-x-0 border-b-0`}>
      {mode !== "freshness" && (
        <div>
          <SpeedText metrics={metrics} />
        </div>
      )}
      {mode !== "speed" && (
        <div>
          <FreshnessText fresh={fresh} />
        </div>
      )}
    </DemoResult>
  );
}

/** 데모 페이지 하나를 iframe으로 띄우고, 그 페이지가 보내 주는 지표를 아래에 표시한다 */
function Frame({ variant, height, mode }: { variant: VariantKey; height: number; mode: ResultMode }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [metrics, setMetrics] = useState<DemoMetrics | null>(null);
  const [fresh, setFresh] = useState<Freshness | null>(null);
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

  // 가격 데이터의 나이는 iframe 안에서 1초마다 갱신되므로 같은 간격으로 읽는다
  useEffect(() => {
    if (mode === "speed") return;
    const read = () => {
      const el = iframeRef.current?.contentDocument?.querySelector<HTMLElement>("[data-age]");
      if (!el) return;
      const next = { age: Number(el.dataset.age), stale: el.dataset.stale === "true" };
      setFresh((prev) => (prev && prev.age === next.age && prev.stale === next.stale ? prev : next));
    };
    const timer = setInterval(read, 500);
    return () => clearInterval(timer);
  }, [mode]);

  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
      <div className="border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
        <p className="text-sm font-semibold text-foreground">{VARIANT[variant].label}</p>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="block truncate font-mono text-xs text-neutral-600 underline dark:text-neutral-400"
        >
          {src}
        </a>
      </div>
      <iframe ref={iframeRef} src={src} title={VARIANT[variant].label} className="w-full bg-white" style={{ height }} />
      <FrameResult mode={mode} metrics={metrics} fresh={fresh} />
      <dl className="grid grid-cols-3 gap-x-2 gap-y-2 border-t border-neutral-200 p-3 sm:grid-cols-5 dark:border-neutral-800">
        {ITEMS.map((item) => {
          const value = item.from === "root" ? metrics?.fcp : metrics?.marks[item.key];
          return (
            <div key={item.key}>
              <dt className="text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">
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
 * - task: 독자가 할 일 한 문장 (머리줄에 나온다)
 * - result: 결과 문장의 종류. 기본은 speed(빈 화면을 본 시간), 데이터가 낡는지가 핵심이면 freshness, 둘 다면 both
 * - interact: 첫 할 일이 페이지 안쪽 조작(버튼)이면 true. 이때 "다시 불러오기"는 강조하지 않는다.
 */
export function DemoFrame({
  variants,
  task,
  interact = false,
  result = "speed",
  height = 330,
}: {
  variants: VariantKey[];
  task: string;
  interact?: boolean;
  result?: ResultMode;
  height?: number;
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
      <div className={`grid gap-3 ${variants.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <Frame key={`${variant}-${reloadKey}`} variant={variant} height={height} mode={result} />
        ))}
      </div>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        실제 페이지를 iframe으로 띄운 것입니다. 지표는 지금 이 브라우저에서 측정한 값이라, 글의 측정값(느린 네트워크
        조건)보다 훨씬 작게 나옵니다.
      </p>
    </LiveDemo>
  );
}
