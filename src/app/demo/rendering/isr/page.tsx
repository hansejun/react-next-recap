import { cacheLife, cacheTag } from "next/cache";
import { PriceBox, ProductHeader, ReviewList } from "../_components/product-view";
import { RevalidateButton } from "../_components/revalidate-button";
import { getProduct, getReviews } from "../_lib/data";

// ISR: 만들어 둔 HTML을 보내되, 정해 둔 시간이 지나면 백그라운드에서 다시 만든다.
export default async function IsrPage() {
  "use cache";
  // 10초가 지난 뒤의 첫 요청은 기존 페이지를 받고, 그 요청이 백그라운드 재생성을 일으킨다
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });
  cacheTag("rendering-demo-product");

  const [product, reviews] = await Promise.all([getProduct(), getReviews()]);

  return (
    <div className="space-y-3">
      <ProductHeader />
      <PriceBox product={product} />
      <ReviewList reviews={reviews} />
      <RevalidateButton />
    </div>
  );
}
