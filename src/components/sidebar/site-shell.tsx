import type { ReactNode } from "react";
import { topicGroups } from "@/lib/topics";
import { SidebarLayout } from "./sidebar-layout";
import type { NavGroup } from "./sidebar-nav";

// 사이드바에 필요한 값만 골라 클라이언트로 보낸다 (설명 문구는 제외)
const navGroups: NavGroup[] = topicGroups.map((group) => ({
  id: group.id,
  label: group.label,
  href: group.href,
  topics: group.topics.map((topic) => ({
    href: `/topics/${topic.slug}`,
    title: topic.title,
    number: topic.number,
    pages: (topic.pages ?? []).map((page, pageIndex) => ({
      href: `/topics/${topic.slug}/${page.slug}`,
      title: page.title,
      number: `${topic.number}.${pageIndex + 1}`,
    })),
  })),
}));

/** 목차와 글이 함께 쓰는 틀. iframe으로 띄우는 /demo에는 씌우지 않는다. */
export function SiteShell({ children }: { children: ReactNode }) {
  return <SidebarLayout groups={navGroups}>{children}</SidebarLayout>;
}
