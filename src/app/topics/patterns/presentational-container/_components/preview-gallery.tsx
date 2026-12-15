"use client";

import { useEffect, useState } from "react";
import { Term } from "@/components/term";
import { METRIC } from "./metrics";
import { BadTeamList } from "./bad-team-list";
import { MEMBERS, apiStats, type Scenario } from "./team-api";
import { TeamMemberList, type TeamMemberListProps } from "./team-member-list";

type Mode = "bad" | "good";

const STATES: { id: TeamMemberListProps["status"]; label: string; scenario: Scenario; button: string }[] = [
  { id: "loading", label: "로딩", scenario: "slow", button: "느린 응답" },
  { id: "empty", label: "빈 목록", scenario: "empty", button: "빈 응답" },
  { id: "error", label: "에러", scenario: "error", button: "실패" },
  { id: "success", label: "정상", scenario: "ok", button: "정상" },
];

// Presentational은 props만 있으면 되므로 네 상태를 고정 값으로 한 번에 그린다
const FIXTURES: Record<TeamMemberListProps["status"], Pick<TeamMemberListProps, "status" | "members">> = {
  loading: { status: "loading", members: [] },
  empty: { status: "empty", members: [] },
  error: { status: "error", members: [] },
  success: { status: "success", members: MEMBERS },
};

const noop = () => {};

/** 상태 미리보기 갤러리: 컴포넌트가 직접 fetch할 때와 props로 렌더할 때를 비교한다 */
export function PreviewGallery() {
  const [mode, setMode] = useState<Mode>("bad");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [run, setRun] = useState(0);
  const [calls, setCalls] = useState(0);
  const [filter, setFilter] = useState<TeamMemberListProps["filter"]>("all");

  useEffect(() => {
    const timer = setInterval(() => setCalls(apiStats.calls), 200);
    return () => clearInterval(timer);
  }, []);

  const previewable = mode === "good" ? STATES.length : 1;

  const play = (next: Scenario) => {
    setScenario(next);
    setRun((n) => n + 1);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {(["bad", "good"] as const).map((item) => (
          <button
            key={item}
            type="button"
            data-action={`mode-${item}`}
            onClick={() => {
              setMode(item);
              setScenario(null);
            }}
            className={`rounded border px-2 py-1 ${
              item === mode
                ? "border-foreground bg-foreground text-background"
                : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            }`}
          >
            {item === "bad" ? "컴포넌트가 직접 fetch" : "props로 렌더"}
          </button>
        ))}
        <button
          type="button"
          data-action="reset-calls"
          onClick={() => {
            apiStats.calls = 0;
            setCalls(0);
          }}
          className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          호출 수 초기화
        </button>
      </div>

      {mode === "bad" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500">이 상태를 보려면 네트워크를 이렇게 만든다:</span>
            {STATES.map((state) => (
              <button
                key={state.id}
                type="button"
                data-action={`scenario-${state.scenario}`}
                onClick={() => play(state.scenario)}
                className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
              >
                {state.button}
              </button>
            ))}
          </div>
          <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
            <p className="mb-2 font-mono text-xs text-neutral-500">{"<BadTeamList />"} (실제 호출)</p>
            {scenario ? (
              <BadTeamList key={run} scenario={scenario} />
            ) : (
              <p className="text-sm text-neutral-500">위 버튼으로 네트워크 상황을 만들면 그때 호출한다.</p>
            )}
          </div>
          <ul className="grid gap-2 sm:grid-cols-4">
            {STATES.map((state) => {
              const ok = state.id === "success";
              return (
                <li
                  key={state.id}
                  data-previewable={ok}
                  className={`rounded border px-2 py-2 text-xs ${
                    ok
                      ? "border-emerald-400 text-emerald-800 dark:border-emerald-700 dark:text-emerald-300"
                      : "border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-300"
                  }`}
                >
                  <p className="font-medium">{state.label}</p>
                  <p>{ok ? "미리보기 가능 (정상 응답일 때만)" : "재현 불가: 서버를 그 상태로 만들어야 한다"}</p>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {STATES.map((state) => (
            <div
              key={state.id}
              data-previewable="true"
              className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800"
            >
              <p className="mb-2 font-mono text-xs text-neutral-500">
                {"<TeamMemberList status="}&quot;{state.id}&quot;{" />"}
              </p>
              <TeamMemberList
                {...FIXTURES[state.id]}
                filter={filter}
                onFilterChange={setFilter}
                onRetry={noop}
              />
            </div>
          ))}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.previewable.description}>{METRIC.previewable.name}</Term>
          </dt>
          <dd data-stat="previewable" className="font-mono tabular-nums">
            {previewable}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.fakeCalls.description}>{METRIC.fakeCalls.name}</Term>
          </dt>
          <dd data-stat="calls" className="font-mono tabular-nums">
            {calls}
          </dd>
        </div>
      </dl>
    </div>
  );
}
