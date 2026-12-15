"use client";

import { useState } from "react";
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
export function LiveDemo() {
  const [scenario, setScenario] = useState<Scenario>("ok");
  const { status, members, filter, setFilter, retry } = useTeamMembers(scenario);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-500">서버 응답:</span>
        {SCENARIOS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setScenario(item.value)}
            className={`rounded border px-2 py-1 ${
              item.value === scenario
                ? "border-foreground bg-foreground text-background"
                : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
        <TeamMemberList
          status={status}
          members={members}
          filter={filter}
          onFilterChange={setFilter}
          onRetry={retry}
        />
      </div>
    </div>
  );
}
