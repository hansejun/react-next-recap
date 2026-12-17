import Link from "next/link";
import { SiteShell } from "@/components/sidebar/site-shell";
import { topicGroups } from "@/lib/topics";

// 루트 페이지: 학습 노트 그룹 목록. 그룹을 누르면 그 그룹의 주제 목차가 나온다.
export default function Home() {
  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-3xl px-6 py-10 xl:py-16">
        <header className="mb-12">
          <h1 className="text-[32px] leading-10 font-medium tracking-[-0.03em] sm:text-[40px] sm:leading-12">학습 노트</h1>
          <p className="mt-2 text-sm text-neutral-500">
            개념을 직접 조작하고 측정해 보며 정리한 글 모음입니다. 보고 싶은 그룹을 고르세요.
          </p>
        </header>

        <ul className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {topicGroups.map((group) => (
            <li key={group.id}>
              <Link
                href={group.href}
                className="block px-2 py-5 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
              >
                <span className="flex items-baseline gap-2 text-lg font-semibold">
                  {group.label}
                  <span className="text-sm font-normal text-neutral-500">주제 {group.topics.length}개</span>
                </span>
                <span className="mt-1 block text-sm text-neutral-500">{group.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </SiteShell>
  );
}
