"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { createRenderLog, RenderCard, RenderResetButton, RenderResult, useRenderCount, type RenderLog } from "@/components/render-count";

const USERS = ["민지", "서준"];

interface UserValue {
  user: string;
  changeUser: () => void;
}

const UserContext = createContext<UserValue | null>(null);

function useUser() {
  const value = useContext(UserContext);
  if (!value) throw new Error("UserContext 안에서만 쓸 수 있습니다");
  return value;
}

type Log = RenderLog<"picker" | "profile" | "notice">;
const appLog: Log = createRenderLog(["picker", "profile", "notice"], "app");
const providerLog: Log = createRenderLog(["picker", "profile", "notice"], "provider");

function UserPicker({ log }: { log: Log }) {
  const { user, changeUser } = useUser();
  useRenderCount(log, "picker", user);
  return (
    <RenderCard log={log} id="picker" title="UserPicker" value={user}>
      <DemoButton
        variant="primary"
        data-action={`${log.name}-change`}
        onClick={() => {
          log.mark("사용자 바꾸기");
          changeUser();
        }}
      >
        사용자 바꾸기
      </DemoButton>
    </RenderCard>
  );
}

function Profile({ log }: { log: Log }) {
  const { user } = useUser();
  useRenderCount(log, "profile", user);
  return <RenderCard log={log} id="profile" title="Profile" value={user} />;
}

function Notice({ log }: { log: Log }) {
  useRenderCount(log, "notice", "점검 안내");
  return <RenderCard log={log} id="notice" title="Notice (사용자를 읽지 않음)" value="점검 안내" />;
}

function Frame({ log, title, children }: { log: Log; title: string; children: ReactNode }) {
  return (
    <LiveDemo title={title} task="'사용자 바꾸기'를 누르고 Notice가 렌더되는지 보세요." action={<RenderResetButton log={log} />}>
      <div className="grid gap-3 sm:grid-cols-3">{children}</div>
      <RenderResult log={log} idle="사용자를 바꾸면 결과가 여기에 나옵니다." />
    </LiveDemo>
  );
}

export function AppStateDemo() {
  const [user, setUser] = useState(USERS[0]);
  const changeUser = () => setUser((prev) => (prev === USERS[0] ? USERS[1] : USERS[0]));
  return (
    <Frame log={appLog} title="App이 state를 가진 경우">
      <UserContext value={{ user, changeUser }}>
        <UserPicker log={appLog} />
        <Profile log={appLog} />
        <Notice log={appLog} />
      </UserContext>
    </Frame>
  );
}

function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(USERS[0]);
  const changeUser = () => setUser((prev) => (prev === USERS[0] ? USERS[1] : USERS[0]));
  return <UserContext value={{ user, changeUser }}>{children}</UserContext>;
}

export function ProviderStateDemo() {
  return (
    <Frame log={providerLog} title="UserProvider가 state를 가진 경우">
      <UserProvider>
        <UserPicker log={providerLog} />
        <Profile log={providerLog} />
        <Notice log={providerLog} />
      </UserProvider>
    </Frame>
  );
}
