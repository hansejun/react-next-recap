import { ROLES, type Member, type Role } from "./team-api";

export type Status = "loading" | "empty" | "error" | "success";

export interface TeamMemberListProps {
  status: Status;
  members: Member[];
  filter: Role | "all";
  onFilterChange: (filter: Role | "all") => void;
  onRetry: () => void;
}

/** Presentational: props만 받아 그린다. fetch도, 자체 state도 없다. */
export function TeamMemberList({ status, members, filter, onFilterChange, onRetry }: TeamMemberListProps) {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap gap-1">
        {ROLES.map((role) => (
          <button
            key={role.value}
            type="button"
            onClick={() => onFilterChange(role.value)}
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
      {status === "loading" && <p className="animate-pulse text-neutral-500">팀원을 불러오는 중...</p>}
      {status === "empty" && <p className="text-neutral-500">아직 팀원이 없습니다.</p>}
      {status === "error" && (
        <p className="text-rose-600 dark:text-rose-400">
          불러오지 못했습니다.{" "}
          <button type="button" onClick={onRetry} className="underline underline-offset-2">
            다시 시도
          </button>
        </p>
      )}
      {status === "success" && (
        <ul className="space-y-1">
          {members.map((member) => (
            <li key={member.id}>
              {member.name} <span className="text-xs text-neutral-500">{member.role}</span>
            </li>
          ))}
          {members.length === 0 && <li className="text-neutral-500">이 역할의 팀원이 없습니다.</li>}
        </ul>
      )}
    </div>
  );
}
