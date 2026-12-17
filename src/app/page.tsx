import Link from "next/link";
import { SiteShell } from "@/components/sidebar/site-shell";
import { topicGroups, type NumberedTopic } from "@/lib/topics";

// 루트 페이지: 그룹별 학습 주제 목차
export default function Home() {
  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-3xl px-6 py-10 xl:py-16">
        <header className="mb-12">
          <h1 className="text-[32px] leading-10 font-medium tracking-[-0.03em] sm:text-[40px] sm:leading-12">학습 노트</h1>
          <p className="mt-2 text-sm text-neutral-500">
            개념을 직접 조작하고 측정해 보며 정리한 글 모음입니다.
          </p>
        </header>

        <div className="space-y-14">
          {topicGroups.map((group) => (
            <section key={group.id}>
              <h2 className="mb-3 flex items-baseline gap-2 px-2 text-lg font-semibold">
                {group.label}
                <span className="text-sm font-normal text-neutral-500">주제 {group.topics.length}개</span>
              </h2>
              <ul className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                {group.topics.map((topic) => (
                  <li key={topic.slug}>
                    <TopicItem topic={topic} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </SiteShell>
  );
}

const linkHover = "transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900";

// 주제 제목(개요 글 링크) + 하위 글 링크
function TopicItem({ topic }: { topic: NumberedTopic }) {
  return (
    <div className={topic.pages ? "pb-2" : undefined}>
      <Link href={`/topics/${topic.slug}`} className={`flex items-baseline gap-4 px-2 py-4 ${linkHover}`}>
        <span className="w-10 shrink-0 font-mono text-sm tabular-nums text-neutral-400">{topic.number}</span>
        <span className="flex-1">
          <span className="font-medium">{topic.title}</span>
          <span className="mt-1 block text-sm text-neutral-500">{topic.description}</span>
        </span>
      </Link>
      {topic.pages && (
        <ol className="ml-14 border-l border-neutral-200 dark:border-neutral-800">
          {topic.pages.map((page, pageIndex) => (
            <li key={page.slug}>
              <Link
                href={`/topics/${topic.slug}/${page.slug}`}
                className={`flex items-baseline gap-3 px-3 py-2 ${linkHover}`}
              >
                <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-neutral-400">
                  {topic.number}.{pageIndex + 1}
                </span>
                <span className="flex-1">
                  <span className="text-sm font-medium">{page.title}</span>
                  <span className="mt-0.5 block text-xs text-neutral-500">{page.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
