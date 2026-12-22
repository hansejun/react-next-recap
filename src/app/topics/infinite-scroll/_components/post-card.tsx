"use client";

import { useEffect } from "react";
import { feedStats } from "./feed-stats";
import type { Post } from "./posts";

export interface PostCardProps {
  post: Post;
  index: number;
  onOpen: (post: Post) => void;
  /** 같은 글이 목록에 두 번 들어왔는지 (offset 밀림 확인용) */
  duplicated?: boolean;
  /** role="feed" 안에서 전체 글 수. 끝을 모르면 -1 */
  setSize?: number;
}

/** 게시물 카드. 높이는 CARD_HEIGHT(96px)로 고정이다. */
export function PostCard({ post, index, onOpen, duplicated = false, setSize }: PostCardProps) {
  // 렌더될 때마다 실행되어 '카드 렌더 횟수' 지표를 센다 (의존성 배열 없음)
  useEffect(() => {
    feedStats.cardRenders += 1;
  });

  return (
    <article
      aria-posinset={setSize === undefined ? undefined : index + 1}
      aria-setsize={setSize}
      className={`flex h-24 items-center gap-3 border-b border-neutral-100 px-4 dark:border-neutral-900 ${
        duplicated ? "bg-rose-50 dark:bg-rose-950/40" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-neutral-200 font-mono text-xs text-neutral-500 dark:bg-neutral-800"
      >
        {index + 1}
      </div>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onOpen(post)}
          className="block max-w-full truncate text-left text-sm font-medium text-foreground hover:underline"
        >
          {post.title}
        </button>
        <p className="truncate text-xs leading-5 text-neutral-500">{post.body}</p>
        <div className="flex gap-2 text-xs leading-5 text-neutral-400">
          <span>{post.author}</span>
          <span>좋아요 {post.likes}</span>
          {duplicated && <span className="font-medium text-rose-600 dark:text-rose-400">중복</span>}
        </div>
      </div>
    </article>
  );
}

/** 카드와 같은 크기의 스켈레톤. 크기가 같아야 데이터가 들어올 때 레이아웃이 튀지 않는다. */
export function CardSkeletons({ count }: { count: number }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex h-24 items-center gap-3 border-b border-neutral-100 px-4 dark:border-neutral-900">
          <div className="h-14 w-14 shrink-0 animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-800" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-3 w-full animate-pulse rounded bg-neutral-100 dark:bg-neutral-900" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** 카드를 눌렀을 때 목록 자리에 뜨는 상세 화면. 목록은 언마운트된다. */
export function PostDetail({ post, onBack }: { post: Post; onBack: () => void }) {
  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <button
        type="button"
        onClick={onBack}
        className="self-start rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        ← 목록으로 (뒤로 가기)
      </button>
      <h3 className="text-lg font-semibold text-foreground">{post.title}</h3>
      <p className="text-xs text-neutral-500">
        {post.author} · 좋아요 {post.likes}
      </p>
      <p className="text-sm leading-6">{post.body}</p>
      <p className="mt-auto text-xs text-neutral-500">
        상세 화면이 뜨는 동안 목록 컴포넌트는 언마운트됩니다. 뒤로 갔을 때 보던 위치로 돌아오는지 확인해 보세요.
      </p>
    </div>
  );
}
