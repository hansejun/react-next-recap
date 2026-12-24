"use client";

import { Suspense, startTransition, use, useEffect, useState, useSyncExternalStore } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { PendingButton } from "./pending-button";
import { createSwitchLog, fetchUser, USER_IDS, type SwitchLog, type User } from "./user-store";

function UserDetails({ name, promise, log }: { name: string; promise: Promise<User>; log: SwitchLog }) {
  const user = use(promise);
  useEffect(() => log.shown(user.name), [log, user]);
  return (
    <>
      <p data-stat={`${name}-user`} className="font-semibold">
        {user.name} · {user.team}
      </p>
      <p>{user.note}</p>
    </>
  );
}

function Details({ name, promise, log }: { name: string; promise: Promise<User> | null; log: SwitchLog }) {
  return (
    <div className={`min-h-20 rounded-md border p-3 text-sm leading-6 ${DEMO_TONE.neutral.card}`}>
      <Suspense fallback={<p>불러오는 중</p>}>
        {promise ? <UserDetails name={name} promise={promise} log={log} /> : <p>고른 사용자가 없습니다</p>}
      </Suspense>
    </div>
  );
}

function Result({ name, log, hasFeedback }: { name: string; log: SwitchLog; hasFeedback: boolean }) {
  const last = useSyncExternalStore(log.subscribe, log.getLast, () => null);
  return (
    <DemoResult>
      <span data-stat={`${name}-result`}>
        {!last
          ? "사용자를 고르면 결과가 여기에 나옵니다."
          : hasFeedback
            ? `${last.name}의 정보가 ${last.ms}초 뒤에 나왔고, 그동안 버튼에 표시가 있었습니다.`
            : `${last.name}의 정보가 ${last.ms}초 뒤에 나왔고, 그동안 화면에 변화가 없었습니다.`}
      </span>
    </DemoResult>
  );
}

const silentLog = createSwitchLog();
const pendingLog = createSwitchLog();

export function SilentDemo() {
  const [promise, setPromise] = useState<Promise<User> | null>(null);
  return (
    <LiveDemo title="표시가 없는 버튼" task="사용자를 누른 직후 버튼과 상세 정보가 바뀌는지 보세요.">
      <div className="flex flex-wrap gap-2">
        {USER_IDS.map((id, index) => (
          <DemoButton
            key={id}
            variant={!promise && index === 0 ? "primary" : "outline"}
            data-action={`silent-${id}`}
            onClick={() => {
              silentLog.start();
              startTransition(() => setPromise(fetchUser(id)));
            }}
          >
            {id}
          </DemoButton>
        ))}
      </div>
      <Details name="silent" promise={promise} log={silentLog} />
      <Result name="silent" log={silentLog} hasFeedback={false} />
    </LiveDemo>
  );
}

export function PendingDemo() {
  const [promise, setPromise] = useState<Promise<User> | null>(null);
  return (
    <LiveDemo title="PendingButton을 쓴 경우" task="사용자를 누른 직후 누른 버튼이 바뀌는지 보세요.">
      <div className="flex flex-wrap gap-2">
        {USER_IDS.map((id, index) => (
          <PendingButton
            key={id}
            variant={!promise && index === 0 ? "primary" : "outline"}
            data-action={`pending-${id}`}
            action={() => {
              pendingLog.start();
              setPromise(fetchUser(id));
            }}
          >
            {id}
          </PendingButton>
        ))}
      </div>
      <Details name="pending" promise={promise} log={pendingLog} />
      <Result name="pending" log={pendingLog} hasFeedback />
    </LiveDemo>
  );
}
