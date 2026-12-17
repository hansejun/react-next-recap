"use client";

import { ACTIONS, INITIAL_STATE } from "./dashboard-state";
import { LiveDemo } from "@/components/live-demo";
import { markAction, RenderResult, ResetButton, useRenderCount } from "./render-stats";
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
  useRenderCount("store", "counter", String(count));
  return (
    <Widget variant="store" widget="counter" title="카운터" value={String(count)}>
      <WidgetButton
        primary
        action="inc-store"
        onClick={() => {
          markAction("store", "+1을 눌렀습니다");
          dashboardStore.setState(ACTIONS.increment);
        }}
      >
        +1
      </WidgetButton>
    </Widget>
  );
}

function NameWidget() {
  const userName = useStore(dashboardStore, (s) => s.userName);
  useRenderCount("store", "name", userName);
  return (
    <Widget variant="store" widget="name" title="사용자 이름" value={userName}>
      <WidgetButton
        action="rename-store"
        onClick={() => {
          markAction("store", "이름 바꾸기를 눌렀습니다");
          dashboardStore.setState(ACTIONS.rename);
        }}
      >
        바꾸기
      </WidgetButton>
    </Widget>
  );
}

function ThemeWidget() {
  const theme = useStore(dashboardStore, (s) => s.theme);
  useRenderCount("store", "theme", theme);
  return (
    <Widget variant="store" widget="theme" title="테마" value={theme}>
      <WidgetButton
        action="theme-store"
        onClick={() => {
          markAction("store", "테마 전환을 눌렀습니다");
          dashboardStore.setState(ACTIONS.toggleTheme);
        }}
      >
        전환
      </WidgetButton>
    </Widget>
  );
}

function NoticeWidget() {
  const noticeCount = useStore(dashboardStore, (s) => s.notices.length);
  useRenderCount("store", "notices", `${noticeCount}건`);
  return <Widget variant="store" widget="notices" title="알림" value={`${noticeCount}건`} />;
}

export function StoreDashboard() {
  return (
    <LiveDemo
      title="스토어에서 필요한 값만 읽는 경우"
      task="같은 +1을 눌러 비교해 보세요. 이번에는 값이 바뀌는 위젯만 렌더되는지 보세요."
      action={<ResetButton variant="store" />}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <CounterWidget />
        <NameWidget />
        <ThemeWidget />
        <NoticeWidget />
      </div>
      <RenderResult variant="store" />
      <ExternalToolbar variant="store" onMessage={receiveFromOutside} />
    </LiveDemo>
  );
}
