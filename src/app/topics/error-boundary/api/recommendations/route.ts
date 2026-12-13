import type { NextRequest } from "next/server";

const LATENCY_MS = 150;

const ITEMS = [
  { id: 1, title: "에러 바운더리 배치 전략", tags: ["react", "error"] },
  { id: 2, title: "Suspense와 함께 쓰기", tags: ["react", "suspense"] },
  { id: 3, title: "에러 로깅 파이프라인 만들기", tags: ["monitoring"] },
];

/**
 * 추천 글 API (학습용).
 * ?broken=1 이면 약속한 형식과 다른 응답(tags: null)을 보낸다. 상태 코드는 200이라 fetch는 성공한다.
 */
export async function GET(request: NextRequest) {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

  if (request.nextUrl.searchParams.get("broken") === "1") {
    return Response.json({ items: ITEMS.map((item) => ({ ...item, tags: null })) });
  }
  return Response.json({ items: ITEMS });
}
