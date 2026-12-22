"use client";

import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";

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
      {user!.name} <span className="text-xs text-neutral-600 dark:text-neutral-400">{user!.email}</span>
    </p>
  );
}

const fallback = <p className="text-sm text-neutral-800 dark:text-neutral-200">사용자 정보를 표시하지 못했습니다</p>;

type CaseId = "noKeys" | "keys";

/** 같은 userId를 두 바운더리에 넘겨 resetKeys 유무를 비교한다 */
export function ResetKeysDemo() {
  const [userId, setUserId] = useState(1);
  // 각 바운더리가 지금 폴백 상태인지. onError로 켜고 onReset(버튼·resetKeys)으로 끈다
  const [failed, setFailed] = useState<Record<CaseId, boolean>>({ noKeys: false, keys: false });
  // 3번을 한 번이라도 골랐는지: 결과 문장이 "아직 안 해 봤다"와 "복구됐다"를 구분하는 데 쓴다
  const [hitBroken, setHitBroken] = useState(false);
  // key를 바꿔 두 바운더리를 새로 만든다 (폴백에 갇힌 쪽도 처음 상태로 돌아간다)
  const [epoch, setEpoch] = useState(0);

  const mark = (id: CaseId, value: boolean) => setFailed((prev) => ({ ...prev, [id]: value }));

  const select = (id: number) => {
    setUserId(id);
    if (id === 3) setHitBroken(true);
  };

  const cases: { id: CaseId; label: string; keys?: unknown[] }[] = [
    { id: "noKeys", label: "resetKeys 없음" },
    { id: "keys", label: "resetKeys={[userId]}", keys: [userId] },
  ];

  let result = "먼저 3번(탈퇴)을 눌러 에러를 내 보세요. 그 다음 1번을 누르면 어느 쪽이 복구되는지 볼 수 있습니다.";
  if (failed.noKeys && failed.keys) result = "3번은 데이터가 없어 두 바운더리 모두 폴백 UI로 바뀌었습니다. 이제 1번을 눌러 보세요.";
  else if (failed.noKeys) result = "resetKeys가 있는 쪽만 자동으로 복구됐고, 없는 쪽은 폴백 UI가 그대로 남아 있습니다.";
  else if (hitBroken) result = "두 바운더리 모두 정상입니다. 에러가 없어지면 resetKeys 쪽은 버튼 없이 복구됩니다.";

  return (
    <LiveDemo
      title="사용자 카드를 resetKeys 유무로 비교"
      task="3번(탈퇴)을 눌러 에러를 낸 뒤 1번으로 돌아가, 두 바운더리 중 어느 쪽이 복구되는지 보세요."
      action={
        <DemoButton
          variant="quiet"
          onClick={() => {
            setUserId(1);
            setHitBroken(false);
            setFailed({ noKeys: false, keys: false });
            setEpoch((value) => value + 1);
          }}
        >
          처음으로
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-neutral-700 dark:text-neutral-300">사용자 선택</span>
        {[1, 2, 3].map((id) => (
          <DemoButton
            key={id}
            variant={id === 3 ? "primary" : "outline"}
            data-user={id}
            aria-pressed={id === userId}
            onClick={() => select(id)}
            className={id !== 3 && id === userId ? "bg-neutral-200 dark:bg-neutral-800" : ""}
          >
            {id}번{id === 3 && " (탈퇴)"}
          </DemoButton>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cases.map(({ id, label, keys }) => {
          const tone: DemoTone = failed[id] ? "bad" : hitBroken ? "good" : "neutral";
          return (
            <div key={id} data-case={id === "keys" ? "keys" : "no-keys"} className={`space-y-2 rounded-md border p-3 ${DEMO_TONE[tone].card}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs text-neutral-700 dark:text-neutral-300">{label}</p>
                <span className={`rounded px-2 py-0.5 text-xs leading-5 font-medium ${DEMO_TONE[tone].pill}`}>
                  {failed[id] ? "폴백" : hitBroken ? "복구됨" : "정상"}
                </span>
              </div>
              {/* userId가 바뀌면 resetKeys가 있는 바운더리는 자동으로 초기화되어 자식을 다시 그린다 */}
              <div className="flex min-h-10 items-center">
                <ErrorBoundary
                  key={epoch}
                  fallback={fallback}
                  resetKeys={keys}
                  onError={() => mark(id, true)}
                  onReset={() => mark(id, false)}
                >
                  <UserCard userId={userId} />
                </ErrorBoundary>
              </div>
            </div>
          );
        })}
      </div>
      <DemoResult className="min-h-[6.5rem] sm:min-h-[3.5rem]">{result}</DemoResult>
    </LiveDemo>
  );
}
