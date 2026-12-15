"use client";

import { useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { buildThread, countRecursive, countTrampoline, type CommentNode } from "./tree";

export type TrampolineVariant = "recursive" | "trampoline";

export const DEPTHS = [1_000, 10_000, 100_000, 1_000_000] as const;
const TIMING_DEPTH = 5_000;
// 브라우저 타이머의 해상도(0.1ms)보다 짧으므로 여러 번 실행한 평균으로 잰다
const RUNS = 200;

const VARIANT_LABEL: Record<TrampolineVariant, string> = {
  recursive: "countRecursive(node)",
  trampoline: "trampoline(node, countStep)",
};

const COUNT: Record<TrampolineVariant, (node: CommentNode) => number> = {
  recursive: countRecursive,
  trampoline: countTrampoline,
};

/** 에러 없이 끝나면 개수, 스택을 넘으면 에러 이름 */
function tryCount(variant: TrampolineVariant, depth: number) {
  try {
    return { ok: true as const, count: COUNT[variant](buildThread(depth)) };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? `${error.name}: ${error.message}` : String(error) };
  }
}

/** 성공하는 가장 깊은 깊이를 찾는다 (두 배씩 늘린 뒤 이분 탐색, 200만에서 멈춤) */
function findMaxDepth(variant: TrampolineVariant) {
  const CAP = 2_000_000;
  let ok = 1_000;
  let fail = 0;
  while (!fail && ok < CAP) {
    const next = Math.min(ok * 2, CAP);
    if (tryCount(variant, next).ok) ok = next;
    else fail = next;
  }
  if (!fail) return { depth: ok, capped: true };
  while (fail - ok > 100) {
    const mid = Math.floor((ok + fail) / 2);
    if (tryCount(variant, mid).ok) ok = mid;
    else fail = mid;
  }
  return { depth: ok, capped: false };
}

export function ThreadCounter({ variant }: { variant: TrampolineVariant }) {
  const [last, setLast] = useState<{ depth: number; text: string; ok: boolean } | null>(null);
  const [maxDepth, setMaxDepth] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);

  const run = (depth: number) => {
    const result = tryCount(variant, depth);
    setLast({ depth, ok: result.ok, text: result.ok ? `댓글 ${fmt(result.count)}개` : result.error });
  };

  const measure = () => {
    const max = findMaxDepth(variant);
    setMaxDepth(`${max.capped ? "" : "약 "}${fmt(max.depth)}${max.capped ? " 이상" : ""}`);
    const thread = buildThread(TIMING_DEPTH);
    const start = performance.now();
    for (let i = 0; i < RUNS; i++) COUNT[variant](thread);
    setTime(`${((performance.now() - start) / RUNS).toFixed(3)}ms`);
  };

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-neutral-500">깊이</span>
        {DEPTHS.map((depth) => (
          <button
            key={depth}
            type="button"
            data-action={`${variant}-${depth}`}
            onClick={() => run(depth)}
            className={buttonClass}
          >
            {fmt(depth)}
          </button>
        ))}
        <button type="button" data-action={`measure-${variant}`} onClick={measure} className={`${buttonClass} ml-auto`}>
          한계 측정
        </button>
      </div>
      <p
        data-result={variant}
        className={`min-h-5 font-mono text-xs ${last && !last.ok ? "text-rose-600 dark:text-rose-400" : "text-neutral-500"}`}
      >
        {last ? `깊이 ${fmt(last.depth)} → ${last.text}` : "깊이를 고르면 답글이 그만큼 이어진 트리의 댓글 수를 센다."}
      </p>
      <StatGrid
        stats={[
          { metric: "maxDepth", id: `max-${variant}`, value: maxDepth },
          { metric: "depthTime", id: `time-${variant}`, value: time },
        ]}
      />
    </DemoCard>
  );
}
