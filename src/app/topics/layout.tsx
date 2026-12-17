import { SiteShell } from "@/components/sidebar/site-shell";

// 모든 학습 주제 페이지에 공통으로 적용되는 레이아웃 (사이드바 + 본문 폭)
export default function TopicsLayout({ children }: LayoutProps<"/topics">) {
  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-3xl px-6 py-10 xl:py-16">{children}</div>
    </SiteShell>
  );
}
