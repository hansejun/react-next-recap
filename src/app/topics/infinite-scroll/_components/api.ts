import { feedStats, simulation } from "./feed-stats";
import { API_PATH, PAGE_SIZE, type CursorPage, type OffsetPage } from "./posts";

async function request<T>(params: URLSearchParams, signal?: AbortSignal): Promise<T> {
  feedStats.requests += 1;
  params.set("limit", String(PAGE_SIZE));
  // 서버 상황 재현 스위치 (새 글 등록, 요청 실패)
  if (simulation.newPosts > 0) params.set("new", String(simulation.newPosts));
  if (simulation.fail) params.set("fail", "1");

  const res = await fetch(`${API_PATH}?${params}`, { signal });
  if (!res.ok) throw new Error("목록을 불러오지 못했습니다");
  return res.json();
}

/** offset 방식: 앞에서 offset개를 건너뛰고 받는다 */
export function fetchPostsByOffset(offset: number) {
  return request<OffsetPage>(new URLSearchParams({ offset: String(offset) }));
}

/** cursor 방식: 마지막으로 받은 글(cursor) 다음부터 받는다 */
export function fetchPostsByCursor(cursor: string | null, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  return request<CursorPage>(params, signal);
}
