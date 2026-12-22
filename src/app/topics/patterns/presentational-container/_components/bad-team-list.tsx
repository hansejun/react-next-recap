"use client";

import { useEffect, useState } from "react";
import { ROLES, fetchTeam, type Member, type Role, type Scenario } from "./team-api";

/**
 * 나쁜 예: 조회, 로딩/에러 state, 필터 state, 마크업을 한 컴포넌트가 모두 가진다.
 * scenario는 데모에서 네트워크 상황을 흉내 내기 위한 인자일 뿐, 화면 상태를 정하지 못한다.
 */
export function BadTeamList({ scenario }: { scenario: Scenario }) {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Role | "all">("all");
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState<string | null>(null);

  const requestKey = `${scenario}:${attempt}`;

  useEffect(() => {
    let cancelled = false;
    fetchTeam(scenario)
      .then((data) => {
        if (cancelled) return;
        setMembers(data);
        setError(false);
        setDone(requestKey);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        setDone(requestKey);
      });
    return () => {
      cancelled = true;
    };
  }, [scenario, requestKey]);

  const loading = done !== requestKey;
  const visible = (members ?? []).filter((m) => filter === "all" || m.role === filter);

  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap gap-1">
        {ROLES.map((role) => (
          <button
            key={role.value}
            type="button"
            onClick={() => setFilter(role.value)}
            className={`rounded border px-2 py-0.5 text-xs ${
              role.value === filter
                ? "border-foreground bg-foreground text-background"
                : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            }`}
          >
            {role.label}
          </button>
        ))}
      </div>
      {loading && <p className="animate-pulse text-neutral-500">팀원을 불러오는 중...</p>}
      {!loading && error && (
        <p className="text-rose-600 dark:text-rose-400">
          불러오지 못했습니다.{" "}
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="underline underline-offset-2">
            다시 시도
          </button>
        </p>
      )}
      {!loading && !error && members?.length === 0 && <p className="text-neutral-500">아직 팀원이 없습니다.</p>}
      {!loading && !error && members && members.length > 0 && (
        <ul className="space-y-1">
          {visible.map((member) => (
            <li key={member.id}>
              {member.name} <span className="text-xs text-neutral-500">{member.role}</span>
            </li>
          ))}
          {visible.length === 0 && <li className="text-neutral-500">이 역할의 팀원이 없습니다.</li>}
        </ul>
      )}
    </div>
  );
}
