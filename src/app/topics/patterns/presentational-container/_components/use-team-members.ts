"use client";

import { useEffect, useState } from "react";
import { fetchTeam, type Member, type Role, type Scenario } from "./team-api";
import type { Status } from "./team-member-list";

/** 로직: 조회 · 로딩/에러 상태 · 필터 · 재시도. 화면은 모른다. */
export function useTeamMembers(scenario: Scenario = "ok") {
  const [filter, setFilter] = useState<Role | "all">("all");
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; members: Member[] | null } | null>(null);

  const requestKey = `${scenario}:${attempt}`;

  useEffect(() => {
    let cancelled = false;
    fetchTeam(scenario)
      .then((members) => !cancelled && setResult({ key: requestKey, members }))
      .catch(() => !cancelled && setResult({ key: requestKey, members: null }));
    return () => {
      cancelled = true;
    };
  }, [scenario, requestKey]);

  const loaded = result?.key === requestKey ? result.members : undefined;
  const status: Status = loaded === undefined ? "loading" : loaded === null ? "error" : loaded.length === 0 ? "empty" : "success";
  const members = (loaded ?? []).filter((m) => filter === "all" || m.role === filter);

  return { status, members, filter, setFilter, retry: () => setAttempt((n) => n + 1) };
}
