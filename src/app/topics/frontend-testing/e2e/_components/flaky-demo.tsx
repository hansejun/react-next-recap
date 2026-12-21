"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { ToneResult, type Outcome } from "../../_components/demo-ui";

// 응답 시간이 들쭉날쭉한 가짜 주문 페이지에 같은 시나리오를 20번 돌린다.
// - 고정 대기: 누르고 500ms 기다린 뒤 한 번만 확인한다 (page.waitForTimeout(500))
// - web-first 단언: 나타날 때까지 다시 확인하며 최대 5초 기다린다 (expect(...).toBeVisible())
// Playwright처럼 실패하면 한 번 재시도하고, 첫 시도 실패 + 재시도 통과는 flaky로 센다.
// 페이지와 타이머는 진짜로 돈다. 결과는 누를 때마다 달라진다.

const RUNS = 20;
const FIXED_WAIT = 500;
const TIMEOUT = 5_000;

/** 대부분은 0.15~0.45초 안에 끝나고, 일곱 번에 한 번쯤 서버가 느려 0.55~1.3초가 걸린다 */
function sampleLatency() {
  return Math.random() < 0.15 ? 550 + Math.random() * 750 : 150 + Math.random() * 300;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** "주문하기"를 누르면 서버 응답 뒤에 "주문 완료"를 그리는 가짜 페이지 */
function openCheckoutPage() {
  const page = document.createElement("div");
  const latency = sampleLatency();
  return {
    latency,
    clickOrder: () => setTimeout(() => (page.textContent = "주문 완료"), latency),
    isDone: () => page.textContent === "주문 완료",
  };
}

type Strategy = "fixed" | "webFirst";

/** 시도 한 번. 통과했는지와 걸린 시간을 돌려준다 */
async function attempt(strategy: Strategy) {
  const page = openCheckoutPage();
  const start = performance.now();
  page.clickOrder();
  if (strategy === "fixed") {
    await sleep(FIXED_WAIT);
    return { pass: page.isDone(), elapsed: performance.now() - start };
  }
  while (performance.now() - start < TIMEOUT) {
    if (page.isDone()) return { pass: true, elapsed: performance.now() - start };
    await sleep(50);
  }
  return { pass: false, elapsed: performance.now() - start };
}

type Verdict = "passed" | "flaky" | "failed";

/** 실패하면 한 번 재시도한다 (retries: 1) */
async function runOnce(strategy: Strategy): Promise<{ verdict: Verdict; elapsed: number }> {
  const first = await attempt(strategy);
  if (first.pass) return { verdict: "passed", elapsed: first.elapsed };
  const second = await attempt(strategy);
  return { verdict: second.pass ? "flaky" : "failed", elapsed: first.elapsed + second.elapsed };
}

interface Summary {
  verdicts: Verdict[];
  averageMs: number;
}

async function runMany(strategy: Strategy): Promise<Summary> {
  const results = await Promise.all(Array.from({ length: RUNS }, () => runOnce(strategy)));
  return {
    verdicts: results.map((result) => result.verdict),
    averageMs: results.reduce((sum, result) => sum + result.elapsed, 0) / RUNS,
  };
}

const MARK: Record<Verdict, { symbol: string; label: string; className: string }> = {
  passed: { symbol: "✓", label: "통과", className: "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400" },
  // flaky와 실패는 둘 다 문제(bad) 색을 쓰고, 기호와 채움 세기로 구분한다
  flaky: { symbol: "↻", label: "flaky", className: "border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200" },
  failed: { symbol: "✕", label: "실패", className: "border-rose-700 bg-rose-600 text-white dark:bg-rose-700" },
};

function Panel({ id, title, code, summary }: { id: Strategy; title: string; code: string; summary: Summary | null }) {
  const count = (verdict: Verdict) => summary?.verdicts.filter((item) => item === verdict).length ?? 0;
  return (
    <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mb-2 font-mono text-xs text-neutral-500">{code}</p>
      <ol className="grid grid-cols-10 gap-1" aria-label={`${title} 실행 ${RUNS}번의 결과`}>
        {Array.from({ length: RUNS }, (_, index) => {
          const verdict = summary?.verdicts[index];
          return (
            <li
              key={index}
              title={verdict ? MARK[verdict].label : "대기"}
              className={`flex aspect-square items-center justify-center rounded border text-xs ${
                verdict ? MARK[verdict].className : "border-dashed border-neutral-300 text-neutral-400 dark:border-neutral-700"
              }`}
            >
              {verdict ? MARK[verdict].symbol : "·"}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs tabular-nums text-neutral-700 dark:text-neutral-300" data-stat={`summary-${id}`}>
        {summary
          ? `통과 ${count("passed")} · flaky ${count("flaky")} · 실패 ${count("failed")} · 한 번에 평균 ${Math.round(summary.averageMs)}ms`
          : "실행 전"}
      </p>
    </div>
  );
}

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“각각 20번 실행”을 눌러 보세요. 같은 페이지, 같은 시나리오를 대기 방식만 바꿔 돌립니다. 여러 번 눌러도 됩니다.",
};

export function FlakyDemo() {
  const [results, setResults] = useState<{ fixed: Summary; webFirst: Summary } | null>(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    const [fixed, webFirst] = await Promise.all([runMany("fixed"), runMany("webFirst")]);
    setResults({ fixed, webFirst });
    setRunning(false);
  };

  let outcome = IDLE;
  if (running) outcome = { tone: "neutral", label: "실행 중", text: "두 방식으로 20번씩 동시에 돌리고 있습니다." };
  else if (results) {
    const unstable = results.fixed.verdicts.filter((verdict) => verdict !== "passed").length;
    const webFirstFailed = results.webFirst.verdicts.filter((verdict) => verdict !== "passed").length;
    outcome = {
      tone: unstable > 0 ? "bad" : "neutral",
      label: unstable > 0 ? "불안정" : "이번엔 운이 좋음",
      text:
        unstable > 0
          ? `고정 대기는 20번 중 ${unstable}번이 첫 시도에 실패했습니다. 코드는 그대로인데 서버가 느린 날에만 빨간불이 됩니다. web-first 단언은 ${webFirstFailed === 0 ? "모두 통과했고" : `${webFirstFailed}번 실패했고`}, 응답이 오자마자 끝나서 평균 대기도 더 짧습니다.`
          : "이번에는 느린 응답이 없어 고정 대기도 모두 통과했습니다. 다시 눌러 보세요. 일곱 번에 한 번꼴로 느린 응답이 섞입니다.",
    };
  }

  return (
    <LiveDemo
      title="같은 시나리오, 다른 대기 방식"
      task="두 방식으로 20번씩 실행해, 어느 쪽에 flaky(첫 시도 실패, 재시도 통과)와 실패가 나오는지 보세요."
      action={
        <DemoButton variant="primary" onClick={() => void run()} disabled={running} data-action="run-flaky">
          {running ? "실행 중…" : "각각 20번 실행"}
        </DemoButton>
      }
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Panel id="fixed" title="고정 대기" code="await page.waitForTimeout(500)" summary={results?.fixed ?? null} />
        <Panel id="webFirst" title="web-first 단언" code="await expect(done).toBeVisible()" summary={results?.webFirst ?? null} />
      </div>
      <p className="text-xs text-neutral-500">✓ 통과 · ↻ flaky(첫 시도 실패, 재시도 통과) · ✕ 실패(재시도도 실패)</p>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
