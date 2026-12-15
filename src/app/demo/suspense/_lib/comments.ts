// 하이드레이션 데모의 댓글 데이터 (학습용). 실제 DB 대신 지연 시간을 둔 함수로 흉내 낸다.

export const COMMENTS_DELAY_MS = 800;
export const COMMENT_COUNT = 200;

export interface Comment {
  id: number;
  author: string;
  text: string;
}

const AUTHORS = ["민지", "서준", "하윤", "도윤", "지아"];
const TEXTS = ["산미가 깔끔해요.", "두 번째 주문입니다.", "핸드드립으로 내리니 향이 좋네요.", "배송이 빨랐어요.", "원두 상태가 신선합니다."];

/** 댓글 조회 (800ms) */
export async function getComments(): Promise<Comment[]> {
  await new Promise((resolve) => setTimeout(resolve, COMMENTS_DELAY_MS));
  return Array.from({ length: COMMENT_COUNT }, (_, i) => ({
    id: i + 1,
    author: AUTHORS[i % AUTHORS.length],
    text: TEXTS[(i * 3) % TEXTS.length],
  }));
}
