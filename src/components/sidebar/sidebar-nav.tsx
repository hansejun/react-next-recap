"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { setGroupOpen, useGroupToggles } from "./sidebar-store";

interface NavLink {
  href: string;
  title: string;
  /** 목차 번호 (예: "01", "01.1") */
  number: string;
}

interface NavTopic extends NavLink {
  pages: NavLink[];
}

export interface NavGroup {
  id: string;
  label: string;
  /** 그룹 페이지 경로 */
  href: string;
  topics: NavTopic[];
}

const linkClass = (current: boolean) =>
  `block min-w-0 flex-1 rounded-md px-2 py-1.5 transition-colors ${
    current
      ? "bg-neutral-200/70 font-medium text-foreground dark:bg-neutral-800"
      : "text-neutral-600 hover:bg-neutral-200/40 hover:text-foreground dark:text-neutral-400 dark:hover:bg-neutral-900"
  }`;

/** 그룹 → 주제 → 하위 글 목록. 그룹과 주제 모두 여닫을 수 있고, 보고 있는 그룹과 주제는 자동으로 펼쳐진다. */
export function SidebarNav({
  groups,
  pathname,
  onNavigate,
}: {
  groups: NavGroup[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  // 사용자가 직접 여닫은 주제만 기록한다. 기록이 없으면 보고 있는 주제만 펼친다.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  // 현재 글이 목록의 보이는 영역 밖에 있으면 목록만 스크롤한다 (scrollIntoView는 본문까지 움직일 수 있다)
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !current) return;
    const navRect = nav.getBoundingClientRect();
    const rect = current.getBoundingClientRect();
    // 접힌 목록 안(hidden)에 있으면 크기가 0이라 스크롤하지 않는다
    if (rect.height === 0) return;
    if (rect.top < navRect.top || rect.bottom > navRect.bottom) {
      nav.scrollTop += rect.top - navRect.top - navRect.height / 2;
    }
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label="학습 주제"
      // 그룹을 펼쳐 목록이 길어지면 스크롤바가 생긴다. 자리를 미리 비워 두어 펼칠 때 내용이 옆으로 밀리지 않게 한다.
      // scrollbar-width는 주지 않는다. Chrome은 그 속성이 있으면 globals.css의 스크롤바 모양을 무시한다
      className="min-h-0 flex-1 divide-y divide-neutral-200 overflow-y-auto overscroll-contain px-3 pb-8 pt-2 text-sm [scrollbar-gutter:stable] dark:divide-neutral-800"
    >
      {groups.map((group) => (
        <GroupSection
          key={group.id}
          group={group}
          pathname={pathname}
          toggled={toggled}
          setToggled={setToggled}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

/** 접고 펼치는 화살표 버튼. 그룹과 주제가 같은 모양·동작을 쓴다. */
function ExpandButton({
  label,
  open,
  controls,
  onClick,
}: {
  label: string;
  open: boolean;
  controls: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/60 hover:text-foreground dark:hover:bg-neutral-800"
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className={`size-3.5 transition-transform ${open ? "rotate-90" : ""}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      >
        <path d="m6 3.5 4.5 4.5L6 12.5" />
      </svg>
    </button>
  );
}

function GroupSection({
  group,
  pathname,
  toggled,
  setToggled,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  toggled: Record<string, boolean>;
  setToggled: Dispatch<SetStateAction<Record<string, boolean>>>;
  onNavigate?: () => void;
}) {
  const listId = useId();
  const groupToggles = useGroupToggles();
  const groupCurrent = pathname === group.href;
  // 그룹 페이지이거나 그 그룹의 글을 보고 있으면 기본으로 펼친다. 직접 여닫은 값이 우선한다.
  const viewing =
    groupCurrent || group.topics.some((topic) => pathname === topic.href || pathname.startsWith(`${topic.href}/`));
  const open = groupToggles[group.id] ?? viewing;

  return (
    // 그룹 사이는 구분선으로 나눈다 (첫 그룹은 위 여백 없음)
    <section className="py-3 first:pt-0">
      <div className="flex items-center gap-0.5 pb-1">
        <h2 className="min-w-0 flex-1 font-semibold">
          <Link
            href={group.href}
            onClick={() => {
              // 접어 둔 그룹이라도 제목을 눌러 들어가면 다시 펼친다
              setGroupOpen(group.id, true);
              onNavigate?.();
            }}
            aria-current={groupCurrent ? "page" : undefined}
            className={`block rounded-md px-2 py-1.5 transition-colors ${
              groupCurrent
                ? "bg-neutral-200/70 text-foreground dark:bg-neutral-800"
                : // 그룹 제목은 주제 링크(neutral-600)보다 진하고 굵게 써서 한눈에 구분되게 한다
                  "text-neutral-900 hover:bg-neutral-200/40 dark:text-neutral-100 dark:hover:bg-neutral-900"
            }`}
          >
            {group.label}
          </Link>
        </h2>
        <ExpandButton
          label={`${group.label} 주제`}
          open={open}
          controls={listId}
          onClick={() => setGroupOpen(group.id, !open)}
        />
      </div>
      {/* 주제는 그룹 제목보다 한 단계 들여 써서 그룹 → 주제 → 하위 글의 위계가 보이게 한다 */}
      <ul id={listId} hidden={!open} className="space-y-0.5 pl-3">
        {group.topics.map((topic) => {
          const active = pathname === topic.href || pathname.startsWith(`${topic.href}/`);
          const topicOpen = toggled[topic.href] ?? active;
          return (
            <TopicItem
              key={topic.href}
              topic={topic}
              pathname={pathname}
              open={topicOpen}
              onToggle={() => setToggled((prev) => ({ ...prev, [topic.href]: !topicOpen }))}
              onNavigate={() => {
                // 접어 둔 주제·그룹이라도 링크를 눌러 들어가면 다시 펼친다
                setToggled((prev) => ({ ...prev, [topic.href]: true }));
                setGroupOpen(group.id, true);
                onNavigate?.();
              }}
            />
          );
        })}
      </ul>
    </section>
  );
}

/** 번호와 제목. 제목이 두 줄이 되어도 번호 아래로 들어가지 않게 나란히 둔다 */
function NavTitle({ link }: { link: NavLink }) {
  return (
    <span className="flex gap-2">
      <span className="shrink-0 font-mono text-xs leading-5 tabular-nums text-neutral-400 dark:text-neutral-500">
        {link.number}
      </span>{" "}
      <span className="min-w-0">{link.title}</span>
    </span>
  );
}

function TopicItem({
  topic,
  pathname,
  open,
  onToggle,
  onNavigate,
}: {
  topic: NavTopic;
  pathname: string;
  open: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const listId = useId();
  const current = pathname === topic.href;

  return (
    <li>
      <div className="flex items-center gap-0.5">
        <Link
          href={topic.href}
          onClick={onNavigate}
          aria-current={current ? "page" : undefined}
          className={linkClass(current)}
        >
          <NavTitle link={topic} />
        </Link>
        {topic.pages.length > 0 && (
          <ExpandButton label={`${topic.title} 하위 글`} open={open} controls={listId} onClick={onToggle} />
        )}
      </div>
      {topic.pages.length > 0 && (
        <ul
          id={listId}
          hidden={!open}
          className="my-1 ml-3 space-y-0.5 border-l border-neutral-200 pl-2 text-[13px] dark:border-neutral-800"
        >
          {topic.pages.map((page) => (
            <li key={page.href}>
              <Link
                href={page.href}
                onClick={onNavigate}
                aria-current={pathname === page.href ? "page" : undefined}
                className={linkClass(pathname === page.href)}
              >
                <NavTitle link={page} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
