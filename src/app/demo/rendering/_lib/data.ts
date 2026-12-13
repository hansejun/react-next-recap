// 렌더링 방식 비교 데모가 함께 쓰는 "상품 상세" 데이터 (학습용).
// 실제 DB 대신 지연 시간을 둔 함수로 흉내 낸다.

export const PRODUCT_DELAY_MS = 300;
export const REVIEWS_DELAY_MS = 1500;
/** 가격이 바뀌는 주기. 데이터가 얼마나 낡았는지 눈으로 확인하기 위한 장치다. */
export const PRICE_PERIOD_MS = 10_000;

export interface Product {
  price: number;
  stock: number;
  /** 서버가 이 데이터를 만든 시각 (epoch ms) */
  fetchedAt: number;
}

export interface Reviews {
  items: { id: number; author: string; rating: number; text: string }[];
  fetchedAt: number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 특정 시각의 "실제" 가격. 10초마다 바뀐다. 서버와 브라우저가 같은 함수를 써서 화면의 가격이 낡았는지 판단한다. */
export function priceAt(time: number) {
  return 30_000 + (Math.floor(time / PRICE_PERIOD_MS) % 7) * 1_000;
}

/** 가격·재고 조회 (300ms) */
export async function getProduct(): Promise<Product> {
  await sleep(PRODUCT_DELAY_MS);
  const now = Date.now();
  return { price: priceAt(now), stock: 3 + (Math.floor(now / PRICE_PERIOD_MS) % 5), fetchedAt: now };
}

/** 리뷰 조회 (1,500ms): 페이지에서 가장 느린 데이터 */
export async function getReviews(): Promise<Reviews> {
  await sleep(REVIEWS_DELAY_MS);
  return {
    items: [
      { id: 1, author: "민지", rating: 5, text: "배송이 빠르고 포장이 꼼꼼합니다." },
      { id: 2, author: "서준", rating: 4, text: "가격 대비 만족스럽습니다." },
      { id: 3, author: "하윤", rating: 5, text: "두 번째 구매입니다. 품질이 일정해요." },
    ],
    fetchedAt: Date.now(),
  };
}
