"use client";

import { useCallback, useState } from "react";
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

  return (
    <LogContext.Provider value={log}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-neutral-500">사용자 id:</span>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            data-input="user-id"
            className="w-28 rounded border border-neutral-300 bg-transparent px-2 py-1 outline-none dark:border-neutral-700"
          />
          {USERS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setUserId(id)}
              className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            >
              {id}
            </button>
          ))}
          <button
            type="button"
            data-action="redraw"
            onClick={() => setRedrawKey((k) => k + 1)}
            className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
          >
            새로 그리기
          </button>
        </div>
        <div className="flex items-center gap-4 rounded border border-neutral-200 p-3 dark:border-neutral-800">
          {/* key가 바뀌면 컴포넌트를 새로 마운트해 "새로 그리기"를 흉내 낸다 */}
          <CheckoutButton key={redrawKey} userId={userId} label="구매하기" />
          <p className="text-xs text-neutral-500">
            배정된 변형: <span data-stat="variant" className="font-mono font-semibold text-foreground">{assignVariant(userId, "checkout-button")}</span>
          </p>
        </div>
        <p className="text-xs text-neutral-500">
          <Term description={METRIC.variantChanges.description}>{METRIC.variantChanges.name}</Term>:{" "}
          <span data-stat="variant-changes" className="font-mono tabular-nums text-foreground">
            {changes}
          </span>
        </p>
        <LogPanel entries={entries} onClear={() => setEntries([])} />
      </div>
    </LogContext.Provider>
  );
}
