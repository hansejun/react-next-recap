import { connection } from "next/server";
import { PriceBox, ProductHeader, ReviewList } from "../_components/product-view";
import { getProduct, getReviews } from "../_lib/data";

// 이 라우트는 응답이 막혀도 된다고 선언한다. (Cache Components에서는 Suspense 없는 요청 시 데이터가 기본적으로 오류다)
export const instant = false;

// 일반적인 SSR: 모든 데이터를 기다린 뒤 완성된 HTML을 한 번에 보낸다.
export default async function SsrBlockingPage() {
  await connection();
  const [product, reviews] = await Promise.all([getProduct(), getReviews()]);

  return (
    <div className="space-y-3">
      <ProductHeader />
      <PriceBox product={product} />
      <ReviewList reviews={reviews} />
    </div>
  );
}
