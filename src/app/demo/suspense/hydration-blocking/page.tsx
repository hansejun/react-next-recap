import { connection } from "next/server";
import { CommentList } from "../_components/comment-list";
import { PostHeader } from "../_components/post-header";
import { getComments } from "../_lib/comments";

// 이 라우트는 응답이 막혀도 된다고 선언한다. (Cache Components에서는 Suspense 없는 요청 시 데이터가 기본적으로 오류다)
export const instant = false;

// Suspense 없음: 댓글을 기다린 뒤 한 번에 보내고, 페이지 전체를 한 덩어리로 하이드레이션한다.
export default async function HydrationBlockingPage() {
  await connection();
  const comments = await getComments();

  return (
    <div className="space-y-3">
      <PostHeader />
      <CommentList comments={comments} />
    </div>
  );
}
