"use client";

import { useEffect, useState } from "react";
import type { Comment } from "../_lib/comments";
import { mark } from "./marks";

/** 렌더할 때마다 정해진 시간만큼 메인 스레드를 붙잡는다. 렌더 비용이 큰 컴포넌트를 흉내 낸다. */
function block(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // 바쁜 대기
  }
}

function CommentItem({ comment }: { comment: Comment }) {
  // 댓글 하나를 그리는 데 1.5ms (200개면 300ms). 하이드레이션 때도 이 렌더를 다시 실행한다.
  block(1.5);
  const [open, setOpen] = useState(false);

  return (
    <li className="flex items-baseline justify-between gap-2 py-1">
      <span>
        <span className="text-xs text-neutral-400">{comment.author}</span> {comment.text}
      </span>
      <button
        type="button"
        data-action={comment.id === 1 ? "reply" : undefined}
        onClick={() => setOpen(!open)}
        className="shrink-0 text-xs text-neutral-400"
      >
        {open ? "닫기" : "답글"}
        {/* 첫 댓글의 답글 버튼이 클릭을 처리한 시각을 기록한다 */}
        {open && comment.id === 1 && <span data-mark="replyOpened" />}
      </button>
    </li>
  );
}

export function CommentList({ comments }: { comments: Comment[] }) {
  // 댓글 목록 전체가 하이드레이션된 시각
  useEffect(() => mark("commentsHydrated"), []);

  return (
    <section data-mark="comments" className="rounded-md border border-neutral-200 p-3">
      <h2 className="mb-1 text-sm font-semibold">댓글 {comments.length}개</h2>
      <ul className="h-56 divide-y divide-neutral-100 overflow-y-auto pr-1 text-sm">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </ul>
    </section>
  );
}

export function CommentsSkeleton() {
  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-3">
      <div className="h-4 w-20 animate-pulse rounded bg-neutral-200" />
      <div className="h-3 w-full animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-5/6 animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-100" />
    </div>
  );
}
