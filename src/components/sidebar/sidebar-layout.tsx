"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { SidebarNav, type NavGroup } from "./sidebar-nav";
import { RESTORE_SCRIPT, setSidebarCollapsed, useSidebarCollapsed } from "./sidebar-store";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/60 hover:text-foreground dark:hover:bg-neutral-800";

/**
 * 왼쪽 사이드바 + 본문.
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
      <aside
        id={sidebarId}
        className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 xl:flex xl:sidebar-collapsed:hidden dark:border-neutral-800 dark:bg-neutral-950"
      >
        <div className="flex h-15 shrink-0 items-center pl-14 pr-4">
          <HomeLink />
        </div>
        <SidebarNav groups={groups} pathname={pathname} />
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
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-neutral-50 text-foreground shadow-xl backdrop:bg-black/40 dark:bg-neutral-950"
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

      <div className="min-w-0 flex-1">{children}</div>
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
