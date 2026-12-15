import { Suspense } from "react";
import { connection } from "next/server";
import { CommentList, CommentsSkeleton } from "../_components/comment-list";
import { PostHeader } from "../_components/post-header";
import { getComments } from "../_lib/comments";

async function Comments() {
  await connection();
  return <CommentList comments={await getComments()} />;
}

// Suspense 경계: 머리를 먼저 보내 하이드레이션하고, 댓글은 도착하는 대로 따로 하이드레이션한다.
export default function HydrationStreamingPage() {
  return (
    <div className="space-y-3">
      <PostHeader />
      <Suspense fallback={<CommentsSkeleton />}>
        <Comments />
      </Suspense>
    </div>
  );
}
