"use client";

import { useState } from "react";
import { CheckIcon, RefreshCwIcon, XIcon } from "lucide-react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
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

type CellKind = "passed" | "flaky" | "failed" | "time";

/**
 * 한 칸의 모양. 상자와 색은 문제가 생긴 칸(flaky, 실패가 1번 이상)에만 쓴다.
 * 통과와 시간은 진한 글자, 실행 전과 0번은 연한 글자로 둔다.
 */
const CELL_ICON = { passed: CheckIcon, flaky: RefreshCwIcon, failed: XIcon, time: null };

function Cell({ kind, label, value, active }: { kind: CellKind; label: string; value: string; active: boolean }) {
  const Icon = CELL_ICON[kind];
  const problem = active && (kind === "flaky" || kind === "failed");
  const look = problem ? `font-semibold ${DEMO_TONE.bad.card}` : active ? "text-neutral-700 dark:text-neutral-300" : "text-neutral-400 dark:text-neutral-500";
  return (
    <div className={`flex h-12 flex-col items-center justify-center rounded-md border border-transparent px-1 text-center text-xs leading-4 tabular-nums sm:h-9 sm:flex-row sm:gap-1 sm:text-[13px] ${look}`}>
      {/* 좁은 화면에서는 위의 열 이름 줄을 숨기므로 칸 안에 함께 적는다 */}
      <span className="mb-0.5 text-[10px] font-normal text-neutral-500 sm:hidden">{label}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {Icon && <Icon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
        {value}
      </span>
    </div>
  );
}

// 표의 열: 방식 이름 + 통과·flaky·실패·평균 시간. 머리줄과 모든 행이 같은 열을 써서 세로줄이 맞는다
const ROW = "grid grid-cols-4 items-center gap-x-2 sm:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]";

const COLUMNS = ["통과", "flaky", "실패", "한 번에 평균"];

function StrategyRow({ id, title, code, summary }: { id: Strategy; title: string; code: string; summary: Summary | null }) {
  const count = (verdict: Verdict) => summary?.verdicts.filter((item) => item === verdict).length ?? 0;
  const text = summary
    ? `통과 ${count("passed")} · flaky ${count("flaky")} · 실패 ${count("failed")} · 한 번에 평균 ${Math.round(summary.averageMs)}ms`
    : "실행 전";
  const show = (n: number) => (summary ? `${n}번` : "-");
  return (
    <div className={`${ROW} gap-y-2 border-t border-neutral-200 py-3 dark:border-neutral-800`}>
      {/* 측정 스크립트가 읽는 값. 화면에는 아래 칸이 보인다 */}
      <span className="sr-only" data-stat={`summary-${id}`}>
        {text}
      </span>
      <div className="col-span-4 sm:col-span-1" aria-hidden>
        <p className="text-sm font-semibold">{title}</p>
        <p className="font-mono text-xs text-neutral-500">{code}</p>
      </div>
      <div className="contents" aria-hidden>
        <Cell kind="passed" label="통과" value={show(count("passed"))} active={!!summary} />
        <Cell kind="flaky" label="flaky" value={show(count("flaky"))} active={count("flaky") > 0} />
        <Cell kind="failed" label="실패" value={show(count("failed"))} active={count("failed") > 0} />
        <Cell kind="time" label="한 번에 평균" value={summary ? `${Math.round(summary.averageMs)}ms` : "-"} active={!!summary} />
      </div>
    </div>
  );
}

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“각각 20번 실행”을 눌러 보세요. 같은 페이지, 같은 시나리오를 대기 방식만 바꿔 실행합니다. 여러 번 눌러도 됩니다.",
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
  if (running) outcome = { tone: "neutral", label: "실행 중", text: "두 방식으로 20번씩 동시에 실행하고 있습니다." };
  else if (results) {
    const unstable = results.fixed.verdicts.filter((verdict) => verdict !== "passed").length;
    const webFirstFailed = results.webFirst.verdicts.filter((verdict) => verdict !== "passed").length;
    outcome = {
      tone: unstable > 0 ? "bad" : "neutral",
      label: unstable > 0 ? "불안정" : "이번엔 운이 좋음",
      text:
        unstable > 0
          ? `고정 대기는 20번 중 ${unstable}번이 첫 시도에 실패했습니다. 코드는 그대로인데 서버 응답이 느릴 때만 테스트가 실패합니다. web-first 단언은 ${webFirstFailed === 0 ? "모두 통과했고" : `${webFirstFailed}번 실패했고`}, 응답이 오자마자 끝나서 평균 대기도 더 짧습니다.`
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
      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>대기 방식 (각 20번)</span>
          {COLUMNS.map((name) => (
            <span key={name} className="text-center">
              {name}
            </span>
          ))}
        </div>
        <StrategyRow id="fixed" title="고정 대기" code="waitForTimeout(500)" summary={results?.fixed ?? null} />
        <StrategyRow id="webFirst" title="web-first 단언" code="expect(done).toBeVisible()" summary={results?.webFirst ?? null} />
      </div>
      {/* 결과 문장이 길어져도 높이가 바뀌지 않게 높이를 잡아 둔다 */}
      <ToneResult outcome={outcome} className="min-h-44 sm:min-h-24" />
    </LiveDemo>
  );
}
