"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoResult, LiveDemo as DemoFrame } from "@/components/live-demo";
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
    <DemoFrame
      title="에러·빈 목록 화면을 확인하려면"
      task={
        <>
          <strong>실패</strong>를 눌러 에러 화면을 띄워 보세요. 실제로 (가짜) API를 불러야 볼 수 있습니다. 그다음 위의{" "}
          <strong>props로 렌더</strong>로 바꿔 같은 화면이 호출 없이 어떻게 보이는지 비교해 보세요.
        </>
      }
      action={
        <DemoButton
          variant="quiet"
          data-action="reset-calls"
          onClick={() => {
            apiStats.calls = 0;
            setCalls(0);
          }}
        >
          호출 수 초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="구현 방식">
        {(["bad", "good"] as const).map((item) => (
          <DemoButton
            key={item}
            variant="outline"
            data-action={`mode-${item}`}
            aria-pressed={item === mode}
            onClick={() => {
              setMode(item);
              setScenario(null);
            }}
            className={item === mode ? "border-foreground bg-foreground text-background hover:bg-foreground" : ""}
          >
            {item === "bad" ? "컴포넌트가 직접 fetch" : "props로 렌더"}
          </DemoButton>
        ))}
      </div>

      {mode === "bad" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">네트워크를 이렇게 만든다:</span>
            {STATES.map((state) => (
              <DemoButton
                key={state.id}
                variant={state.scenario === "error" && scenario === null ? "primary" : "outline"}
                data-action={`scenario-${state.scenario}`}
                aria-pressed={scenario === state.scenario}
                onClick={() => play(state.scenario)}
                className={scenario === state.scenario ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
              >
                {state.button}
              </DemoButton>
            ))}
          </div>
          <div className="rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
            <p className="mb-2 font-mono text-xs text-neutral-600 dark:text-neutral-400">{"<BadTeamList />"} (실제 호출)</p>
            <div className="min-h-[8.5rem]">
              {scenario ? (
                <BadTeamList key={run} scenario={scenario} />
              ) : (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">위 버튼으로 네트워크 상황을 만들면 그때 호출합니다.</p>
              )}
            </div>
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
                      ? "border-emerald-600 text-emerald-900 dark:border-emerald-600 dark:text-emerald-200"
                      : "border-rose-600 text-rose-800 dark:border-rose-600 dark:text-rose-200"
                  }`}
                >
                  <p className="font-semibold">{state.label}</p>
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
              className="rounded-md border border-neutral-300 p-3 dark:border-neutral-700"
            >
              <p className="mb-2 font-mono text-xs text-neutral-600 dark:text-neutral-400">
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

      <DemoResult className="min-h-[4.5rem]">
        {mode === "bad" ? (
          scenario === null ? (
            <p>네트워크 상황 버튼을 누르면, 화면 하나를 보려고 (가짜) API를 몇 번 호출했는지 여기에 알려 줍니다.</p>
          ) : (
            <p>
              화면 하나를 확인하려고 API를 실제로 호출했습니다. 지금까지 호출 <strong>{calls}회</strong>이고, 미리볼 수 있는 상태는 정상
              하나뿐입니다.
            </p>
          )
        ) : (
          <p>
            로딩·빈 목록·에러·정상 네 화면이 API 호출 없이 한꺼번에 그려졌습니다. 호출 <strong>{calls}회</strong>, 미리볼 수 있는 상태{" "}
            <strong>{previewable}개</strong>입니다.
          </p>
        )}
      </DemoResult>

      <dl className="grid grid-cols-2 gap-2">
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.previewable.description}>{METRIC.previewable.name}</Term>
          </dt>
          <dd data-stat="previewable" className="font-mono text-base font-semibold tabular-nums">
            {previewable}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.fakeCalls.description}>{METRIC.fakeCalls.name}</Term>
          </dt>
          <dd data-stat="calls" className="font-mono text-base font-semibold tabular-nums">
            {calls}
          </dd>
        </div>
      </dl>
    </DemoFrame>
  );
}
