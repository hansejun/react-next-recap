import type { Product, Reviews } from "../_lib/data";
import { AddToCart } from "./add-to-cart";
import { Freshness } from "./freshness";

// 모든 렌더링 방식 데모가 함께 쓰는 화면 조각. data-mark는 "이 조각이 DOM에 도착한 시각"을 기록하는 표식이다.

const card = "rounded-md border border-neutral-200 p-3";

export function ProductHeader() {
  return (
    <header data-mark="header" className="space-y-1">
      <h1 className="text-lg font-bold">핸드드립 원두 200g</h1>
      <p className="text-sm text-neutral-500">에티오피아 예가체프 · 로스팅 후 3일 이내 발송</p>
    </header>
  );
}

export function PriceBox({ product }: { product: Product }) {
  return (
    <section data-mark="price" className={card}>
      <p className="text-xl font-bold tabular-nums">{product.price.toLocaleString("ko-KR")}원</p>
      <p className="text-xs text-neutral-500">재고 {product.stock}개</p>
      <Freshness price={product.price} fetchedAt={product.fetchedAt} />
      <AddToCart />
    </section>
  );
}

export function ReviewList({ reviews }: { reviews: Reviews }) {
  return (
    <section data-mark="reviews" className={card}>
      <h2 className="mb-2 text-sm font-semibold">리뷰 {reviews.items.length}개</h2>
      <ul className="space-y-1 text-sm">
        {reviews.items.map((review) => (
          <li key={review.id}>
            <span className="text-amber-500">{"★".repeat(review.rating)}</span> {review.text}{" "}
            <span className="text-xs text-neutral-400">{review.author}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PriceSkeleton() {
  return (
    <div data-mark="skeleton" className={`${card} space-y-2`}>
      <div className="h-7 w-28 animate-pulse rounded bg-neutral-200" />
      <div className="h-3 w-16 animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-40 animate-pulse rounded bg-neutral-100" />
      <div className="h-7 w-24 animate-pulse rounded bg-neutral-200" />
    </div>
  );
}

export function ReviewsSkeleton() {
  return (
    <div className={`${card} space-y-2`}>
      <div className="h-4 w-16 animate-pulse rounded bg-neutral-200" />
      <div className="h-3 w-full animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-5/6 animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-100" />
    </div>
  );
}
