"use client";

import { ACTIONS, INITIAL_STATE } from "./dashboard-state";
import { RenderStats, useRenderCount } from "./render-stats";
import { createStore, useStore } from "./store";
import { ExternalToolbar } from "./toolbar";
import { Widget, WidgetButton } from "./widget";

// 모듈 최상위에 만든 스토어. React 트리 밖에서도 같은 객체를 쓴다.
const dashboardStore = createStore(INITIAL_STATE);

// 웹소켓 핸들러 같은 React 밖 코드: 스토어를 직접 호출하면 된다
function receiveFromOutside() {
  dashboardStore.setState(ACTIONS.receiveNotice);
}

function CounterWidget() {
  const count = useStore(dashboardStore, (s) => s.count);
  useRenderCount("store", "counter");
  return (
    <Widget title="카운터" value={String(count)}>
      <WidgetButton action="inc-store" onClick={() => dashboardStore.setState(ACTIONS.increment)}>
        +1
      </WidgetButton>
    </Widget>
  );
}

function NameWidget() {
  const userName = useStore(dashboardStore, (s) => s.userName);
  useRenderCount("store", "name");
  return (
    <Widget title="사용자 이름" value={userName}>
      <WidgetButton action="rename-store" onClick={() => dashboardStore.setState(ACTIONS.rename)}>
        바꾸기
      </WidgetButton>
    </Widget>
  );
}

function ThemeWidget() {
  const theme = useStore(dashboardStore, (s) => s.theme);
  useRenderCount("store", "theme");
  return (
    <Widget title="테마" value={theme}>
      <WidgetButton action="theme-store" onClick={() => dashboardStore.setState(ACTIONS.toggleTheme)}>
        전환
      </WidgetButton>
    </Widget>
  );
}

function NoticeWidget() {
  const noticeCount = useStore(dashboardStore, (s) => s.notices.length);
  useRenderCount("store", "notices");
  return <Widget title="알림" value={`${noticeCount}건`} />;
}

export function StoreDashboard() {
  return (
    <div className="space-y-3">
      <RenderStats variant="store" />
      <ExternalToolbar variant="store" onMessage={receiveFromOutside} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <CounterWidget />
        <NameWidget />
        <ThemeWidget />
        <NoticeWidget />
      </div>
    </div>
  );
}
