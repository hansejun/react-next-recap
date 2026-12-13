import type { NextRequest } from "next/server";
import { buildFeed, PAGE_SIZE, type CursorPage, type OffsetPage } from "../../_components/posts";

const LATENCY_MS = 200;

/**
 * 게시물 목록 API (학습용). offset 방식과 cursor 방식을 모두 지원한다.
 *
 * - ?offset=30        앞에서 30개를 건너뛰고 반환 → 목록 앞에 새 글이 끼어들면 밀린다
 * - ?cursor=post-30   post-30 다음 글부터 반환 → 새 글이 끼어들어도 영향 없다
 * - ?new=3            그사이 새 글 3개가 등록된 상황을 재현
 * - ?fail=1           서버 오류 재현
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

  if (params.get("fail") === "1") {
    return Response.json({ message: "목록을 불러오지 못했습니다" }, { status: 500 });
  }

  const feed = buildFeed(Number(params.get("new") ?? 0));
  const limit = Number(params.get("limit") ?? PAGE_SIZE);

  // offset 방식: 앞에서 N개를 건너뛴다
  if (params.has("offset")) {
    const offset = Number(params.get("offset"));
    const page: OffsetPage = {
      items: feed.slice(offset, offset + limit),
      hasMore: offset + limit < feed.length,
    };
    return Response.json(page);
  }

  // cursor 방식: 마지막으로 받은 항목 다음부터
  const cursor = params.get("cursor");
  const start = cursor ? feed.findIndex((post) => post.id === cursor) + 1 : 0;
  const items = feed.slice(start, start + limit);
  const page: CursorPage = {
    items,
    nextCursor: start + limit < feed.length ? items[items.length - 1].id : null,
  };
  return Response.json(page);
}
