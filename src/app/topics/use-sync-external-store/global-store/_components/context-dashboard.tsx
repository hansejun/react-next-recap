"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ACTIONS, INITIAL_STATE, type DashboardState } from "./dashboard-state";
import { RenderStats, useRenderCount } from "./render-stats";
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
  useRenderCount("context", "counter");
  return (
    <Widget title="카운터" value={String(state.count)}>
      <WidgetButton action="inc-context" onClick={() => update(ACTIONS.increment)}>
        +1
      </WidgetButton>
    </Widget>
  );
}

function NameWidget() {
  const { state, update } = useDashboard();
  useRenderCount("context", "name");
  return (
    <Widget title="사용자 이름" value={state.userName}>
      <WidgetButton action="rename-context" onClick={() => update(ACTIONS.rename)}>
        바꾸기
      </WidgetButton>
    </Widget>
  );
}

function ThemeWidget() {
  const { state, update } = useDashboard();
  useRenderCount("context", "theme");
  return (
    <Widget title="테마" value={state.theme}>
      <WidgetButton action="theme-context" onClick={() => update(ACTIONS.toggleTheme)}>
        전환
      </WidgetButton>
    </Widget>
  );
}

function NoticeWidget() {
  const { state } = useDashboard();
  useRenderCount("context", "notices");
  return <Widget title="알림" value={`${state.notices.length}건`} />;
}

export function ContextDashboard() {
  return (
    <div className="space-y-3">
      <RenderStats variant="context" />
      <ExternalToolbar variant="context" onMessage={receiveFromOutside} />
      <DashboardProvider>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <CounterWidget />
          <NameWidget />
          <ThemeWidget />
          <NoticeWidget />
        </div>
      </DashboardProvider>
    </div>
  );
}
