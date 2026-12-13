import Link from "next/link";
import { categoryLabel, topics, type Topic } from "@/lib/topics";

// 루트 페이지: 학습 주제 목차
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">React · Next.js 학습 목차</h1>
        <p className="mt-2 text-sm text-neutral-500">
          주제를 클릭하면 해당 학습 페이지로 이동합니다.
        </p>
      </header>

      {topics.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500 dark:border-neutral-700">
          아직 등록된 학습 주제가 없습니다.
        </p>
      ) : (
        <ol className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {topics.map((topic, index) => (
            <li key={topic.slug}>
              <TopicItem topic={topic} number={index + 1} />
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

function TopicHeading({ topic, number }: { topic: Topic; number: number }) {
  return (
    <>
      <span className="w-10 shrink-0 font-mono text-sm tabular-nums text-neutral-400">
        {pad(number)}
      </span>
      <span className="flex-1">
        <span className="font-medium">{topic.title}</span>
        <span className="mt-1 block text-sm text-neutral-500">{topic.description}</span>
      </span>
      <span className="shrink-0 rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
        {categoryLabel[topic.category]}
      </span>
    </>
  );
}

function TopicItem({ topic, number }: { topic: Topic; number: number }) {
  const rowClass = "flex items-baseline gap-4 px-2 py-4";
  const linkHover = "transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900";

  // 단일 페이지 주제: 주제 전체가 링크
  if (!topic.pages) {
    return (
      <Link href={`/topics/${topic.slug}`} className={`${rowClass} ${linkHover}`}>
        <TopicHeading topic={topic} number={number} />
      </Link>
    );
  }

  // 여러 페이지 주제: 그룹 제목(개요 페이지 링크) + 하위 페이지 링크
  return (
    <div className="pb-2">
      <Link href={`/topics/${topic.slug}`} className={`${rowClass} ${linkHover}`}>
        <TopicHeading topic={topic} number={number} />
      </Link>
      <ol className="ml-14 border-l border-neutral-200 dark:border-neutral-800">
        {topic.pages.map((page, pageIndex) => (
          <li key={page.slug}>
            <Link
              href={`/topics/${topic.slug}/${page.slug}`}
              className={`flex items-baseline gap-3 px-3 py-2 ${linkHover}`}
            >
              <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-neutral-400">
                {pad(number)}.{pageIndex + 1}
              </span>
              <span className="flex-1">
                <span className="text-sm font-medium">{page.title}</span>
                <span className="mt-0.5 block text-xs text-neutral-500">{page.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
