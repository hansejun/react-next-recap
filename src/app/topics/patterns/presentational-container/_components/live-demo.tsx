"use client";

import { useState } from "react";
import { DemoButton, DemoResult, LiveDemo as DemoFrame } from "@/components/live-demo";
import type { Scenario } from "./team-api";
import { TeamMemberList } from "./team-member-list";
import { useTeamMembers } from "./use-team-members";

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: "ok", label: "정상" },
  { value: "slow", label: "느린 응답" },
  { value: "empty", label: "빈 응답" },
  { value: "error", label: "실패" },
];

/** useTeamMembers(로직) + TeamMemberList(화면)를 이어 붙인 실제 동작. 네트워크 상황만 바꿔 같은 화면 컴포넌트를 확인한다. */
export function ScenarioDemo() {
  const [scenario, setScenario] = useState<Scenario>("ok");
  const [touched, setTouched] = useState(false);
  const { status, members, filter, setFilter, retry } = useTeamMembers(scenario);

  const current = SCENARIOS.find((item) => item.value === scenario)!;
  const statusText: Record<typeof status, string> = {
    loading: "불러오는 중 화면",
    success: "목록 화면",
    empty: "빈 목록 화면",
    error: "에러 화면",
  };
  return (
    <DemoFrame
      title="훅(로직)과 화면을 이어 붙인 실제 동작"
      task={
        <>
          <strong>실패</strong>를 눌러 서버 응답을 바꿔 보세요. 화면 컴포넌트는 그대로인데 보이는 화면만 달라집니다.
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">서버 응답:</span>
        {SCENARIOS.map((item) => (
          <DemoButton
            key={item.value}
            variant={item.value === "error" && scenario === "ok" ? "primary" : "outline"}
            aria-pressed={item.value === scenario}
            onClick={() => {
              setScenario(item.value);
              setTouched(true);
            }}
            className={item.value === scenario ? "border-foreground bg-foreground text-background hover:bg-foreground" : ""}
          >
            {item.label}
          </DemoButton>
        ))}
      </div>
      <div className="min-h-[12.5rem] rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
        <TeamMemberList
          status={status}
          members={members}
          filter={filter}
          onFilterChange={setFilter}
          onRetry={retry}
        />
      </div>
      <DemoResult className="min-h-[5rem]">
        {touched ? (
          <p>
            서버 응답을 <strong>{current.label}</strong>으로 바꿨더니 <code>TeamMemberList</code>가 {statusText[status]}을 그립니다.
            컴포넌트 코드는 하나도 바뀌지 않았습니다.
          </p>
        ) : (
          <p>서버 응답 버튼을 누르면 같은 <code>TeamMemberList</code>가 어떤 화면을 그리는지 여기에 알려 줍니다.</p>
        )}
      </DemoResult>
    </DemoFrame>
  );
}
