import Link from "next/link";

// 모든 학습 주제 페이지에 공통으로 적용되는 레이아웃 (목차로 돌아가기 링크)
export default function TopicsLayout({ children }: LayoutProps<"/topics">) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <nav className="mb-8">
        <Link href="/" className="text-sm text-neutral-500 hover:text-foreground">
          ← 목차로 돌아가기
        </Link>
      </nav>
      {children}
    </div>
  );
}
