"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPostsByOffset } from "../../_components/api";
import { DemoControls } from "../../_components/demo-controls";
import { FeedMetrics } from "../../_components/feed-metrics";
import { feedStats, recordPosts, resetFeedStats } from "../../_components/feed-stats";
import { PostCard, PostDetail } from "../../_components/post-card";
import type { Post } from "../../_components/posts";

/**
 * 일반적으로 작성한 무한 스크롤.
 * scroll 이벤트로 바닥을 감지하고, offset으로 다음 페이지를 받아 전부 DOM에 붙인다.
 */
function NaiveFeed({ onOpen }: { onOpen: (post: Post) => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  // 최신 요청 상태 (scroll 핸들러에서 state를 읽으면 클로저에 갇힌 옛 값을 보게 된다)
  const request = useRef({ offset: 0, loading: false, done: false });

  const loadMore = useCallback(async () => {
    if (request.current.loading || request.current.done) return; // 중복 요청 가드
    request.current.loading = true;
    setLoading(true);
    try {
      const page = await fetchPostsByOffset(request.current.offset);
      request.current.offset += page.items.length;
      request.current.done = !page.hasMore;
      setPosts((prev) => [...prev, ...page.items]);
      setHasMore(page.hasMore);
    } catch (error) {
      // 실패하면 기록만 남긴다. 사용자는 실패한 줄 모른다.
      console.error(error);
    } finally {
      request.current.loading = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => {
      feedStats.triggerCalls += 1;
      // 스크롤할 때마다 레이아웃 값을 읽어 바닥 근처인지 계산한다
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200) void loadMore();
    };

    void loadMore(); // 첫 페이지
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [loadMore]);

  useEffect(() => {
    recordPosts(posts.map((post) => post.id));
  }, [posts]);

  // 데모용: 두 번째로 등장한 id를 표시한다
  const seen = new Set<string>();

  return (
    <div ref={containerRef} data-feed-scroll className="h-full overflow-y-auto">
      {posts.map((post, index) => {
        const duplicated = seen.has(post.id);
        seen.add(post.id);
        // 중복 id가 오면 key도 충돌한다 (개발 모드 콘솔에 경고가 뜬다)
        return (
          <PostCard key={post.id} post={post} index={index} duplicated={duplicated} onOpen={onOpen} />
        );
      })}
      {loading && <p className="p-4 text-center text-sm text-neutral-500">불러오는 중...</p>}
      {!hasMore && (
        <p data-feed-end className="p-4 text-center text-sm text-neutral-500">
          마지막 게시물입니다
        </p>
      )}
    </div>
  );
}

export function NaiveFeedDemo() {
  const [openPost, setOpenPost] = useState<Post | null>(null);

  // 데모가 처음 그려질 때 지표를 초기화한다 (자식의 첫 요청보다 먼저 실행되어야 해서 effect가 아닌 초기화 함수에서 한다)
  useState(resetFeedStats);

  return (
    <div className="space-y-3">
      <FeedMetrics />
      <DemoControls />
      <div className="h-[480px] overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">
        {openPost ? (
          <PostDetail post={openPost} onBack={() => setOpenPost(null)} />
        ) : (
          <NaiveFeed onOpen={setOpenPost} />
        )}
      </div>
    </div>
  );
}
