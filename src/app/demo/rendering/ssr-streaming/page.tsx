import { Suspense } from "react";
import { connection } from "next/server";
import { PriceBox, PriceSkeleton, ProductHeader, ReviewList, ReviewsSkeleton } from "../_components/product-view";
import { getProduct, getReviews } from "../_lib/data";

async function Price() {
  await connection();
  return <PriceBox product={await getProduct()} />;
}

async function ProductReviews() {
  await connection();
  return <ReviewList reviews={await getReviews()} />;
}

// 스트리밍 SSR: 준비된 부분부터 보내고, 느린 부분은 Suspense 경계 단위로 나중에 이어 보낸다.
export default function SsrStreamingPage() {
  return (
    <div className="space-y-3">
      <ProductHeader />
      <Suspense fallback={<PriceSkeleton />}>
        <Price />
      </Suspense>
      <Suspense fallback={<ReviewsSkeleton />}>
        <ProductReviews />
      </Suspense>
    </div>
  );
}
