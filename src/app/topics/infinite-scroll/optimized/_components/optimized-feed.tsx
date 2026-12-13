"use client";

import { QueryClient, QueryClientProvider, useInfiniteQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { fetchPostsByCursor } from "../../_components/api";
import { DemoControls } from "../../_components/demo-controls";
import { FeedMetrics } from "../../_components/feed-metrics";
import { feedStats, recordPosts, resetFeedStats } from "../../_components/feed-stats";
import { CardSkeletons, PostCard, PostDetail } from "../../_components/post-card";
import { CARD_HEIGHT, PAGE_SIZE, type Post } from "../../_components/posts";
import { useLoadMore } from "./use-load-more";

// props가 같으면 렌더를 건너뛴다. 새 페이지가 붙어도 이미 그려진 카드는 다시 렌더되지 않는다.
const MemoPostCard = memo(PostCard);

function usePostFeed() {
  return useInfiniteQuery({
    queryKey: ["posts"],
    // signal: 언마운트되거나 queryKey가 바뀌면 진행 중인 요청을 취소한다
    queryFn: ({ pageParam, signal }) => fetchPostsByCursor(pageParam, signal),
    initialPageParam: null as string | null,
    // undefined를 반환하면 hasNextPage가 false가 된다
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

function countCallback() {
  feedStats.triggerCalls += 1;
}

/**
 * 가상화와 UX를 고려한 무한 스크롤.
 * IntersectionObserver + cursor + useInfiniteQuery + 가상화 + 스크롤 복원 + 에러 재시도 + 접근성
 */
function OptimizedFeed({
  initialOffset,
  onOpen,
}: {
  /** 뒤로 가기로 돌아왔을 때 복원할 스크롤 위치 */
  initialOffset: number;
  onOpen: (post: Post, scrollOffset: number) => void;
}) {
  const { data, fetchNextPage, refetch, hasNextPage, isPending, isFetching, isFetchingNextPage, isError } =
    usePostFeed();
  const scrollRef = useRef<HTMLDivElement>(null);

  const pageCount = data?.pages.length ?? 0;
  const posts = data?.pages.flatMap((page) => page.items) ?? [];

  // 화면 근처의 카드만 렌더링한다
  // eslint-disable-next-line react-hooks/incompatible-library -- React Compiler를 쓰지 않으므로 메모이제이션 문제와 무관하다
  const virtualizer = useVirtualizer({
    count: posts.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => CARD_HEIGHT,
    overscan: 5,
    initialOffset,
  });

  const sentinelRef = useLoadMore(() => void fetchNextPage(), {
    // 요청 중·에러·마지막 페이지에서는 자동 요청을 멈춘다
    enabled: hasNextPage && !isFetching && !isError,
    pageCount,
    rootRef: scrollRef,
    onCallback: countCallback,
  });

  useEffect(() => {
    recordPosts((data?.pages ?? []).flatMap((page) => page.items.map((post) => post.id)));
  }, [data]);

  // memo가 깨지지 않도록 참조를 고정한다
  const handleOpen = useCallback(
    (post: Post) => onOpen(post, scrollRef.current?.scrollTop ?? 0),
    [onOpen],
  );

  const showBackToTop = (virtualizer.scrollOffset ?? 0) > CARD_HEIGHT * 6;

  return (
    <div className="relative h-full">
      <div ref={scrollRef} data-feed-scroll className="h-full overflow-y-auto">
        {isPending && <CardSkeletons count={5} />}

        <div
          role="feed"
          aria-busy={isFetchingNextPage}
          aria-label="게시물 목록"
          className="relative"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((item) => {
            const post = posts[item.index];
            return (
              <div
                key={post.id}
                className="absolute left-0 top-0 w-full"
                style={{ height: item.size, transform: `translateY(${item.start}px)` }}
              >
                <MemoPostCard post={post} index={item.index} setSize={-1} onOpen={handleOpen} />
              </div>
            );
          })}
        </div>

        {/* 실제 카드와 같은 높이의 스켈레톤 */}
        {isFetchingNextPage && <CardSkeletons count={3} />}
        {isError && (
          <div role="alert" className="flex items-center justify-center gap-3 p-4 text-sm">
            <span className="text-rose-600 dark:text-rose-400">목록을 불러오지 못했습니다.</span>
            <button
              type="button"
              data-action="retry"
              onClick={() => void (pageCount > 0 ? fetchNextPage() : refetch())}
              className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            >
              다시 시도
            </button>
          </div>
        )}
        {!hasNextPage && posts.length > 0 && (
          <p data-feed-end className="p-4 text-center text-sm text-neutral-500">
            마지막 게시물입니다
          </p>
        )}
        {/* sentinel은 스켈레톤보다 아래에 둔다 */}
        <div ref={sentinelRef} aria-hidden="true" className="h-px" />
      </div>

      {/* 스크린 리더에 새 항목이 추가됐음을 알린다 */}
      <p aria-live="polite" className="sr-only">
        {pageCount > 1 ? `게시물 ${PAGE_SIZE}개를 더 불러와 총 ${posts.length}개입니다` : ""}
      </p>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => virtualizer.scrollToOffset(0)}
          className="absolute bottom-4 right-4 rounded-full border border-neutral-300 bg-background px-3 py-1.5 text-xs shadow-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          ↑ 맨 위로
        </button>
      )}
    </div>
  );
}

export function OptimizedFeedDemo() {
  // 목록이 언마운트돼도 캐시가 남도록 QueryClient는 목록보다 위에 둔다
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // 5분 동안은 캐시를 신선하다고 보고 다시 마운트돼도 재요청하지 않는다. 실패는 재시도 버튼에 맡긴다.
          queries: { staleTime: 5 * 60 * 1000, retry: false },
        },
      }),
  );
  const [view, setView] = useState<{ post: Post | null; scrollOffset: number }>({
    post: null,
    scrollOffset: 0,
  });

  // 데모가 처음 그려질 때 지표를 초기화한다 (자식의 첫 요청보다 먼저 실행되어야 해서 effect가 아닌 초기화 함수에서 한다)
  useState(resetFeedStats);

  // 떠날 때 스크롤 위치를 함께 저장한다
  const handleOpen = useCallback((post: Post, scrollOffset: number) => setView({ post, scrollOffset }), []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="space-y-3">
        <FeedMetrics />
        <DemoControls />
        <div className="h-[480px] overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
          {view.post ? (
            <PostDetail post={view.post} onBack={() => setView((prev) => ({ ...prev, post: null }))} />
          ) : (
            <OptimizedFeed initialOffset={view.scrollOffset} onOpen={handleOpen} />
          )}
        </div>
      </div>
    </QueryClientProvider>
  );
}
