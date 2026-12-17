"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ACTIONS, INITIAL_STATE, type DashboardState } from "./dashboard-state";
import { LiveDemo } from "@/components/live-demo";
import { markAction, RenderResult, ResetButton, useRenderCount } from "./render-stats";
import { ExternalToolbar } from "./toolbar";
import { Widget, WidgetButton } from "./widget";

type Update = (fn: (s: DashboardState) => Partial<DashboardState>) => void;

const DashboardContext = createContext<{ state: DashboardState; update: Update } | null>(null);

function useDashboard() {
  const value = useContext(DashboardContext);
  if (!value) throw new Error("DashboardProvider 안에서만 사용할 수 있다");
  return value;
}

// React 밖 코드가 상태를 바꾸려면 Provider 안의 setter를 모듈 변수로 빼내야 한다
const bridge: { update: Update | null } = { update: null };

function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(INITIAL_STATE);
  const update = useCallback<Update>((fn) => setState((s) => ({ ...s, ...fn(s) })), []);

  useEffect(() => {
    bridge.update = update;
    return () => {
      bridge.update = null;
    };
  }, [update]);

  // value는 state가 바뀔 때마다 새 객체다. 어떤 필드가 바뀌든 모든 소비자가 렌더된다.
  return <DashboardContext value={{ state, update }}>{children}</DashboardContext>;
}

function receiveFromOutside() {
  bridge.update?.(ACTIONS.receiveNotice);
}

function CounterWidget() {
  const { state, update } = useDashboard();
  useRenderCount("context", "counter", String(state.count));
  return (
    <Widget variant="context" widget="counter" title="카운터" value={String(state.count)}>
      <WidgetButton
        primary
        action="inc-context"
        onClick={() => {
          markAction("context", "+1을 눌렀습니다");
          update(ACTIONS.increment);
        }}
      >
        +1
      </WidgetButton>
    </Widget>
  );
}

function NameWidget() {
  const { state, update } = useDashboard();
  useRenderCount("context", "name", state.userName);
  return (
    <Widget variant="context" widget="name" title="사용자 이름" value={state.userName}>
      <WidgetButton
        action="rename-context"
        onClick={() => {
          markAction("context", "이름 바꾸기를 눌렀습니다");
          update(ACTIONS.rename);
        }}
      >
        바꾸기
      </WidgetButton>
    </Widget>
  );
}

function ThemeWidget() {
  const { state, update } = useDashboard();
  useRenderCount("context", "theme", state.theme);
  return (
    <Widget variant="context" widget="theme" title="테마" value={state.theme}>
      <WidgetButton
        action="theme-context"
        onClick={() => {
          markAction("context", "테마 전환을 눌렀습니다");
          update(ACTIONS.toggleTheme);
        }}
      >
        전환
      </WidgetButton>
    </Widget>
  );
}

function NoticeWidget() {
  const { state } = useDashboard();
  useRenderCount("context", "notices", `${state.notices.length}건`);
  return <Widget variant="context" widget="notices" title="알림" value={`${state.notices.length}건`} />;
}

export function ContextDashboard() {
  return (
    <LiveDemo
      title="Context로 내려 주는 경우"
      task="카운터의 +1을 눌러 보세요. 값이 바뀌는 위젯은 하나입니다."
      action={<ResetButton variant="context" />}
    >
      <DashboardProvider>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <CounterWidget />
          <NameWidget />
          <ThemeWidget />
          <NoticeWidget />
        </div>
      </DashboardProvider>
      <RenderResult variant="context" />
      <ExternalToolbar variant="context" onMessage={receiveFromOutside} />
    </LiveDemo>
  );
}
