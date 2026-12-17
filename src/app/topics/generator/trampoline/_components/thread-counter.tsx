"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, StatGrid, Verdict } from "../../_components/demo-ui";
import { buildThread, countRecursive, countTrampoline, type CommentNode } from "./tree";

export type TrampolineVariant = "recursive" | "trampoline";

export const DEPTHS = [1_000, 10_000, 100_000, 1_000_000] as const;
const TIMING_DEPTH = 5_000;
// 브라우저 타이머의 해상도(0.1ms)보다 짧으므로 여러 번 실행한 평균으로 잰다
const RUNS = 200;

const VARIANT_TITLE: Record<TrampolineVariant, string> = {
  recursive: "재귀 호출: countRecursive(node)",
  trampoline: "트램펄린: trampoline(node, countStep)",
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
  // 깊이별로 성공/실패를 기억해 버튼 옆에 보여 준다
  const [tried, setTried] = useState<Record<number, boolean>>({});
  const [maxDepth, setMaxDepth] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  // 마지막으로 한 조작: 깊이를 골랐는지, 한계를 쟀는지
  const [lastAction, setLastAction] = useState<"depth" | "measure" | null>(null);

  const run = (depth: number) => {
    const result = tryCount(variant, depth);
    setLast({ depth, ok: result.ok, text: result.ok ? `댓글 ${fmt(result.count)}개` : result.error });
    setTried((prev) => ({ ...prev, [depth]: result.ok }));
    setLastAction("depth");
  };

  const measure = () => {
    const max = findMaxDepth(variant);
    setMaxDepth(`${max.capped ? "" : "약 "}${fmt(max.depth)}${max.capped ? " 이상" : ""}`);
    const thread = buildThread(TIMING_DEPTH);
    const start = performance.now();
    for (let i = 0; i < RUNS; i++) COUNT[variant](thread);
    setTime(`${((performance.now() - start) / RUNS).toFixed(3)}ms`);
    setLastAction("measure");
  };

  const lastTone = last ? (last.ok ? "good" : "bad") : "neutral";
  const verdictTone = lastAction === "measure" ? (variant === "recursive" ? "bad" : "good") : lastTone;

  return (
    <LiveDemo
      title={VARIANT_TITLE[variant]}
      task="깊이를 1,000부터 차례로 키워 눌러 보세요. 답글이 그 깊이만큼 한 줄로 이어진 댓글 트리의 댓글 수를 셉니다."
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-neutral-600 dark:text-neutral-400">깊이</span>
        {DEPTHS.map((depth) => (
          <DemoButton
            key={depth}
            variant={depth === DEPTHS[0] ? "primary" : "outline"}
            data-action={`${variant}-${depth}`}
            onClick={() => run(depth)}
          >
            {fmt(depth)}
            {depth in tried && (
              <span
                className={`ml-2 rounded px-1.5 text-xs leading-5 ${DEMO_TONE[tried[depth] ? "good" : "bad"].pill}`}
              >
                {tried[depth] ? "성공" : "실패"}
              </span>
            )}
          </DemoButton>
        ))}
      </div>
      <p
        data-result={variant}
        className={`min-h-12 rounded-md border px-3 py-2 font-mono text-sm leading-6 [overflow-wrap:anywhere] ${DEMO_TONE[lastTone].card}`}
      >
        {last ? `깊이 ${fmt(last.depth)} → ${last.text}` : "깊이를 고르면 여기에 결과가 나옵니다."}
      </p>
      <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <DemoButton data-action={`measure-${variant}`} onClick={measure}>
          한계 측정
        </DemoButton>
        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          성공하는 가장 깊은 깊이를 찾습니다 (잠깐 걸립니다)
        </span>
      </div>
      <StatGrid
        stats={[
          {
            metric: "maxDepth",
            id: `max-${variant}`,
            value: maxDepth,
            tone: maxDepth ? (variant === "recursive" ? "bad" : "good") : "neutral",
          },
          { metric: "depthTime", id: `time-${variant}`, value: time },
        ]}
      />
      <Verdict tone={verdictTone}>
        {lastAction === null
          ? "깊이 버튼을 누르면 결과가 여기에 나옵니다. 깊어져도 끝까지 세면 성공입니다."
          : lastAction === "measure"
            ? variant === "recursive"
              ? `에러 없이 셀 수 있는 가장 깊은 트리는 ${maxDepth}입니다. 이보다 깊으면 함수 호출이 쌓여 스택이 넘칩니다.`
              : `에러 없이 셀 수 있는 가장 깊은 트리는 ${maxDepth}입니다(200만에서 측정을 멈췄습니다). 깊이를 늘려도 호출이 쌓이지 않아 스택이 넘치지 않습니다.`
            : last!.ok
              ? `깊이 ${fmt(last!.depth)}는 끝까지 셌습니다. 더 깊은 깊이도 눌러 보세요.`
              : `깊이 ${fmt(last!.depth)}에서 실패했습니다. 답글 하나마다 함수 호출이 하나씩 쌓이다가 호출 스택의 한계를 넘었기 때문입니다.`}
      </Verdict>
    </LiveDemo>
  );
}
