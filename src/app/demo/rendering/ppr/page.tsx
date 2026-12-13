import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { PriceBox, PriceSkeleton, ProductHeader, ReviewList } from "../_components/product-view";
import { getProduct, getReviews } from "../_lib/data";

// 요청마다 새로 조회한다: 가격과 재고는 항상 최신이어야 한다
async function LivePrice() {
  await connection();
  return <PriceBox product={await getProduct()} />;
}

// 캐시한다: 리뷰는 조금 늦게 반영돼도 된다. 결과가 정적 셸에 포함된다.
async function CachedReviews() {
  "use cache";
  cacheLife("hours");
  return <ReviewList reviews={await getReviews()} />;
}

// 부분 프리렌더링: 정적인 부분과 캐시한 부분은 미리 만든 셸로 즉시 보내고, 요청 시 데이터만 스트리밍한다.
export default function PprPage() {
  return (
    <div className="space-y-3">
      <ProductHeader />
      <Suspense fallback={<PriceSkeleton />}>
        <LivePrice />
      </Suspense>
      <CachedReviews />
    </div>
  );
}
