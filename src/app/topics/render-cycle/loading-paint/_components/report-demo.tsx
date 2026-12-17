"use client";

import { useRef, useState } from "react";
import { buttonClass, DemoCard, StatGrid, TraceTimeline } from "../../_components/demo-ui";
import type { TraceEntry } from "../../_components/flow-types";
import { afterFrame, blockFor, createRecorder } from "../../_components/recorder";
import { waitForPaint } from "./wait-for-paint";

export type ReportVariant = "blocked" | "painted";

const LABEL: Record<ReportVariant, string> = {
  blocked: "setLoading(true) 뒤 바로 집계",
  painted: "setLoading(true) 뒤 페인트를 기다리고 집계",
};

const BUILD_MS = 400;
const recorders = { blocked: createRecorder(), painted: createRecorder() };

type Recorder = (typeof recorders)["blocked"];

function buildReport(recorder: Recorder) {
  recorder.mark("loop", "집계 시작");
  blockFor(BUILD_MS); // 주문 수만 건을 집계하는 작업을 흉내 낸다
  recorder.mark("loop", "집계 끝");
  return "3,482,000원";
}

interface Result {
  nextPaint: number;
  loading: number;
  shown: number;
  trace: TraceEntry[];
}

export function ReportDemo({ variant }: { variant: ReportVariant }) {
  const recorder = recorders[variant];
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  recorder.mark("react", `렌더: loading=${loading}`);

  const handleClick = async (clickedAt: number) => {
    recorder.start(clickedAt);
    recorder.mark("loop", "click 핸들러 시작");
    measure(clickedAt);

    setReport(null);
    setLoading(true);
    if (variant === "painted") await waitForPaint();
    const next = buildReport(recorder);
    setReport(next);
    setLoading(false);
  };

  // 프레임마다 화면에 나갈 DOM을 확인한다. 페인트 직전(rAF)의 DOM이 그 프레임에 그려진다
  const measure = (clickedAt: number) => {
    let firstPaint: number | null = null;
    let loadingFrom: number | null = null;
    let loadingFor = 0;
    const tick = () => {
      const status = statusRef.current!.dataset.status;
      recorder.mark("browser", status === "loading" ? "프레임: '집계 중...'이 그려짐" : "프레임: 결과가 그려짐");
      afterFrame((now) => {
        firstPaint ??= now - clickedAt;
        if (status === "loading") {
          loadingFrom ??= now;
          requestAnimationFrame(tick);
          return;
        }
        if (loadingFrom !== null) loadingFor = now - loadingFrom;
        setResult({ nextPaint: firstPaint, loading: loadingFor, shown: now - clickedAt, trace: recorder.stop() });
      });
    };
    requestAnimationFrame(tick);
  };

  const status = loading ? "loading" : report ? "done" : "idle";
  return (
    <DemoCard label={LABEL[variant]}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          data-run={variant}
          disabled={loading}
          onClick={(event) => handleClick(event.timeStamp)}
          className={buttonClass}
        >
          월 매출 집계
        </button>
        <p ref={statusRef} data-status={status} className="text-sm">
          {loading ? "집계 중..." : (report ?? "대기")}
        </p>
      </div>
      <StatGrid
        stats={[
          {
            metric: "nextPaint",
            id: `paint-${variant}`,
            value: result && `${Math.round(result.nextPaint)}ms`,
            warn: (result?.nextPaint ?? 0) > 200,
          },
          { metric: "loadingVisible", id: `loading-${variant}`, value: result && `${Math.round(result.loading)}ms` },
          { metric: "resultShown", id: `shown-${variant}`, value: result && `${Math.round(result.shown)}ms` },
        ]}
      />
      <TraceTimeline entries={result?.trace ?? null} id={variant} />
    </DemoCard>
  );
}
