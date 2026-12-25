"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AgentIcon } from "@/components/agent/agent-icon";
import { closeAgent, isAgentWide, openAgent, useAgentOpen } from "@/components/agent/agent-store";
import type { PageContext } from "@/components/agent/protocol";
import { collectHeadings } from "@/lib/headings";
import { SidebarNav, type NavGroup } from "./sidebar-nav";
import { RESTORE_SCRIPT, collapseSidebarForWidePanel, restoreSidebarAfterWidePanel, setSidebarCollapsed, useSidebarCollapsed } from "./sidebar-store";

// 패널을 열 때만 필요한 코드(Markdown 렌더러 포함)라서 처음 열 때 내려받는다
const AgentPanel = dynamic(() => import("@/components/agent/agent-panel").then((mod) => mod.AgentPanel));

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/60 hover:text-foreground dark:hover:bg-neutral-800";

/** 경로에 해당하는 글 제목 (목차에 없는 경로는 사이트 이름) */
function findPageTitle(groups: NavGroup[], pathname: string) {
  const group = groups.find((item) => item.href === pathname);
  if (group) return group.label;
  for (const topic of groups.flatMap((group) => group.topics)) {
    if (topic.href === pathname) return topic.title;
    const page = topic.pages.find((item) => item.href === pathname);
    if (page) return `${topic.title} - ${page.title}`;
  }
  return "학습 노트";
}

/**
 * 왼쪽 사이드바 + 본문 + 오른쪽 AI 대화 패널.
 * - 넓은 화면(xl 이상): 본문 옆에 고정되고 버튼으로 접고 편다. 더 좁으면 본문 오른쪽의 용어 툴팁이 잘린다.
 * - 좁은 화면: 상단 바의 버튼으로 여는 서랍(dialog)이 된다.
 */
export function SidebarLayout({ groups, children }: { groups: NavGroup[]; children: ReactNode }) {
  const pathname = usePathname();
  const collapsed = useSidebarCollapsed();
  // Cache Components는 이동 전 화면을 숨긴 채 DOM에 남긴다. 목차와 글의 사이드바가 함께 있을 수 있어 id를 고정하지 않는다
  const sidebarId = useId();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawerRef.current?.close();

  const agentOpen = useAgentOpen();
  const agentPanelId = useId();
  const agentButtonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pageTitle = findPageTitle(groups, pathname);

  const closeAgentPanel = () => {
    // 숨겨 둔 버튼이 다시 보인 뒤에야 포커스를 돌려줄 수 있다
    flushSync(closeAgent);
    // 넓게 보기가 접어 둔 사이드바는 패널을 닫으면 다시 편다
    restoreSidebarAfterWidePanel();
    agentButtonRef.current?.focus();
  };

  // innerText는 화면에 보이는 글자만 읽는다. 숨겨 둔 이전 페이지(Activity)는 들어가지 않는다
  // CSS가 그린 제목 번호는 innerText에 없으므로, 독자가 "4.1"이라고 물어도 알 수 있게 따로 붙인다
  const readPage = (): PageContext => {
    const content = contentRef.current;
    const headings = content ? collectHeadings(content) : [];
    const outline = headings.map(({ number, title }) => `${number} ${title}`).join("\n");
    const text = content?.innerText ?? "";
    return { path: pathname, title: pageTitle, text: outline ? `[제목 번호]\n${outline}\n\n[본문]\n${text}` : text };
  };

  // 뒤로 가기처럼 링크를 누르지 않은 이동에서도 서랍을 닫는다.
  // 화면이 숨겨질 때도 정리 함수가 실행되므로, 숨은 화면에 모달이 열린 채 남지 않는다
  useEffect(() => {
    const drawer = drawerRef.current;
    return () => drawer?.close();
  }, [pathname]);

  return (
    <div
      data-sidebar={collapsed ? "collapsed" : "expanded"}
      suppressHydrationWarning
      className="flex-1 xl:flex"
    >
      {/* 서버 HTML에서만 실행한다. 클라이언트 렌더에서는 실행되지 않는 타입으로 바꿔 React 경고를 피한다 */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: RESTORE_SCRIPT }}
      />

      {/* 넓은 화면 */}
      <button
        type="button"
        aria-label="사이드바"
        aria-expanded={!collapsed}
        aria-controls={sidebarId}
        title={collapsed ? "사이드바 열기" : "사이드바 닫기"}
        onClick={() => setSidebarCollapsed(!collapsed)}
        className={`${iconButton} fixed left-3 top-3 z-30 max-xl:hidden`}
      >
        <SidebarIcon />
      </button>
      {/* 폭이 바뀌는 바깥 틀. 안쪽 패널은 288px을 유지한 채 밀려 나가 글자가 줄바꿈되지 않는다 (애니메이션은 globals.css의 .sidebar-rail) */}
      <aside id={sidebarId} className="sidebar-rail sticky top-0 hidden h-dvh shrink-0 overflow-hidden xl:block">
        <div className="sidebar-panel flex h-dvh w-72 flex-col border-r border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex h-15 shrink-0 items-center pl-14 pr-4">
            <HomeLink />
          </div>
          <SidebarNav groups={groups} pathname={pathname} />
        </div>
      </aside>

      {/* 좁은 화면 */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-neutral-200 bg-background px-3 xl:hidden dark:border-neutral-800">
        <button
          type="button"
          aria-label="사이드바 열기"
          aria-haspopup="dialog"
          onClick={() => drawerRef.current?.showModal()}
          className={iconButton}
        >
          <SidebarIcon />
        </button>
        <HomeLink />
      </header>
      <dialog
        ref={drawerRef}
        aria-label="학습 주제"
        // 내용 바깥(backdrop)을 누르면 이벤트 대상이 dialog 자신이 된다
        onClick={(event) => event.target === event.currentTarget && closeDrawer()}
        className="sidebar-drawer m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-neutral-50 text-foreground shadow-xl dark:bg-neutral-950"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center gap-2 px-3">
            <button type="button" aria-label="사이드바 닫기" onClick={closeDrawer} className={iconButton}>
              <SidebarIcon />
            </button>
            <HomeLink onClick={closeDrawer} />
          </div>
          <SidebarNav groups={groups} pathname={pathname} onNavigate={closeDrawer} />
        </div>
      </dialog>

      <div ref={contentRef} className="min-w-0 flex-1">
        {children}
      </div>

      {/* 좁은 화면에서는 상단 바의 오른쪽 끝에 겹쳐 놓인다 */}
      <button
        ref={agentButtonRef}
        type="button"
        aria-label="AI 대화 열기"
        aria-expanded={agentOpen}
        title="AI 대화 열기"
        hidden={agentOpen}
        onClick={() => {
          openAgent();
          // 지난번에 넓게 보기로 썼다면 열 때도 사이드바를 접는다
          if (isAgentWide()) collapseSidebarForWidePanel();
        }}
        className={`${iconButton} fixed right-3 top-2.5 z-20 xl:top-3`}
      >
        <AgentIcon />
      </button>
      {agentOpen && (
        <AgentPanel id={agentPanelId} readPage={readPage} onClose={closeAgentPanel} />
      )}
    </div>
  );
}

function HomeLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="text-sm font-semibold tracking-tight">
      학습 노트
    </Link>
  );
}

function SidebarIcon() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2" />
      <path d="M7.75 3.75v12.5" />
    </svg>
  );
}
