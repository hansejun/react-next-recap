"use client";

import { useCallback, useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { LogPanel, type LogEntry } from "./log-panel";
import { METRIC } from "./metrics";
import { assignVariant, withExperiment } from "./with-experiment";
import { LogContext, type LogType } from "./with-impression-log";

function CheckoutButtonA({ label }: { label: string }) {
  return (
    <button type="button" className="rounded border border-neutral-400 px-4 py-2 text-sm dark:border-neutral-600">
      {label}
    </button>
  );
}

function CheckoutButtonB({ label }: { label: string }) {
  return (
    <button type="button" className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
      {label} →
    </button>
  );
}

const CheckoutButton = withExperiment(CheckoutButtonA, CheckoutButtonB, { experiment: "checkout-button" });

const USERS = ["user-1", "user-2", "user-3", "user-4"];

/** 사용자 id로 변형을 배정한다. 같은 id는 몇 번을 새로 그려도 같은 변형이다. */
export function ExperimentDemo() {
  const [userId, setUserId] = useState(USERS[0]);
  const [redrawKey, setRedrawKey] = useState(0);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const log = useCallback((type: LogType, text: string, meta?: string) => {
    setEntries((prev) => [...prev, { id: prev.length + 1, type, text, meta }]);
  }, []);

  // 같은 사용자 id로 연속 노출됐을 때 변형이 바뀐 횟수
  const exposures = entries.filter((e) => e.type === "exposure").map((e) => (e.meta ?? "").split("|"));
  const changes = exposures.filter((cur, i) => i > 0 && exposures[i - 1][0] === cur[0] && exposures[i - 1][1] !== cur[1]).length;

  const variant = assignVariant(userId, "checkout-button");
  return (
    <LogContext.Provider value={log}>
      <LiveDemo
        title="사용자 id로 변형을 배정한다"
        task={
          <>
            <strong>user-2</strong>를 눌러 id를 바꾸고 아래 버튼 모양이 바뀌는지 보세요. 같은 id에서{" "}
            <strong>새로 그리기</strong>를 눌러도 모양이 그대로여야 합니다.
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="experiment-user-id" className="text-sm font-medium">
            사용자 id
          </label>
          <input
            id="experiment-user-id"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            data-input="user-id"
            className="h-9 w-28 rounded-md border border-neutral-400 bg-transparent px-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-foreground dark:border-neutral-600"
          />
          {USERS.map((id) => (
            <DemoButton
              key={id}
              variant={id === "user-2" && userId === "user-1" ? "primary" : "outline"}
              aria-pressed={userId === id}
              onClick={() => setUserId(id)}
              className={userId === id && !(id === "user-2" && userId === "user-1") ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
            >
              {id}
            </DemoButton>
          ))}
          <DemoButton variant="quiet" data-action="redraw" onClick={() => setRedrawKey((k) => k + 1)}>
            새로 그리기
          </DemoButton>
        </div>
        <div className="flex items-center gap-4 rounded border border-neutral-300 p-3 dark:border-neutral-700">
          {/* key가 바뀌면 컴포넌트를 새로 마운트해 "새로 그리기"를 흉내 낸다 */}
          <CheckoutButton key={redrawKey} userId={userId} label="구매하기" />
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            배정된 변형: <span data-stat="variant" className="font-mono font-semibold text-foreground">{variant}</span>
          </p>
        </div>
        <DemoResult className="min-h-[4.5rem]">
          <p>
            {userId || "(빈 id)"}에는 변형 {variant}가 배정됐습니다.{" "}
            <Term description={METRIC.variantChanges.description}>{METRIC.variantChanges.name}</Term>{" "}
            <span data-stat="variant-changes" className="font-mono font-semibold tabular-nums">
              {changes}
            </span>
            회: {changes === 0 ? "같은 id는 몇 번을 새로 그려도 같은 변형입니다." : "같은 id인데 변형이 바뀌었습니다."}
          </p>
        </DemoResult>
        <LogPanel entries={entries} onClear={() => setEntries([])} />
      </LiveDemo>
    </LogContext.Provider>
  );
}
