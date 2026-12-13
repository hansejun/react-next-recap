"use client";

import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";

const USERS: Record<number, { name: string; email: string } | undefined> = {
  1: { name: "민지", email: "minji@example.com" },
  2: { name: "서준", email: "seojun@example.com" },
  // 3번 사용자는 탈퇴해서 데이터가 없다
};

function UserCard({ userId }: { userId: number }) {
  const user = USERS[userId];
  // user가 undefined면 여기서 TypeError가 난다
  return (
    <p className="text-sm">
      {user!.name} <span className="text-xs text-neutral-500">{user!.email}</span>
    </p>
  );
}

const fallback = <p className="text-sm text-amber-700 dark:text-amber-400">사용자 정보를 표시하지 못했습니다</p>;

/** 같은 userId를 두 경계에 넘겨 resetKeys 유무를 비교한다 */
export function ResetKeysDemo() {
  const [userId, setUserId] = useState(1);

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-500">사용자 선택:</span>
        {[1, 2, 3].map((id) => (
          <button
            key={id}
            type="button"
            data-user={id}
            onClick={() => setUserId(id)}
            className={`rounded border px-2 py-0.5 ${
              id === userId
                ? "border-foreground bg-foreground text-background"
                : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            }`}
          >
            {id}번{id === 3 && " (탈퇴)"}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div data-case="no-keys" className="space-y-1">
          <p className="text-xs text-neutral-500">resetKeys 없음</p>
          <ErrorBoundary fallback={fallback}>
            <UserCard userId={userId} />
          </ErrorBoundary>
        </div>
        <div data-case="keys" className="space-y-1">
          <p className="text-xs text-neutral-500">resetKeys={"{[userId]}"}</p>
          {/* userId가 바뀌면 경계가 스스로 초기화되어 자식을 다시 그린다 */}
          <ErrorBoundary fallback={fallback} resetKeys={[userId]}>
            <UserCard userId={userId} />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}
