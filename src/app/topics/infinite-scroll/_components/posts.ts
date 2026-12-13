// 무한 스크롤 주제에서 쓰는 게시물 데이터 (Route Handler와 클라이언트 데모가 함께 사용)

export interface Post {
  id: string;
  title: string;
  body: string;
  author: string;
  likes: number;
}

/** offset 방식 응답 (?offset=30&limit=30) */
export interface OffsetPage {
  items: Post[];
  hasMore: boolean;
}

/** cursor 방식 응답 (?cursor=post-30&limit=30) */
export interface CursorPage {
  items: Post[];
  /** 다음 페이지가 없으면 null */
  nextCursor: string | null;
}

export const TOTAL_POSTS = 600;
export const PAGE_SIZE = 30;
/** 카드 한 장의 높이(px). 스켈레톤·가상화 estimateSize가 같은 값을 쓴다. */
export const CARD_HEIGHT = 96;
export const API_PATH = "/topics/infinite-scroll/api/posts";

const SUBJECTS = ["무한 스크롤", "가상화", "IntersectionObserver", "cursor 페이지네이션", "스크롤 복원", "스켈레톤 UI"];
const ANGLES = ["처음 적용한 후기", "흔한 버그 모음", "성능 측정 기록", "면접 질문 정리", "도입 전 체크리스트"];
const AUTHORS = ["민지", "서준", "하윤", "도현", "지우"];

function createPost(id: string, seed: number, title?: string): Post {
  return {
    id,
    title: title ?? `${SUBJECTS[seed % SUBJECTS.length]} ${ANGLES[seed % ANGLES.length]} (${seed})`,
    body: "목록이 길어질수록 DOM과 메모리가 함께 늘어난다. 요청 제어, 데이터 정합성, 스크롤 위치까지 함께 챙겨야 한다.",
    author: AUTHORS[seed % AUTHORS.length],
    likes: (seed * 37) % 500,
  };
}

/**
 * 최신순 피드를 만든다.
 * newCount: 사용자가 스크롤하는 사이 새로 등록된 글 수. 새 글은 목록 맨 앞에 끼어든다.
 */
export function buildFeed(newCount: number): Post[] {
  const fresh = Array.from({ length: newCount }, (_, i) => {
    const n = newCount - i;
    return createPost(`new-${n}`, n, `방금 올라온 새 글 ${n}`);
  });
  const base = Array.from({ length: TOTAL_POSTS }, (_, i) => createPost(`post-${i + 1}`, i + 1));
  return [...fresh, ...base];
}
