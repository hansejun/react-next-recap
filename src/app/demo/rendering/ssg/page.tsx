import { cacheLife } from "next/cache";
import { PriceBox, ProductHeader, ReviewList } from "../_components/product-view";
import { getProduct, getReviews } from "../_lib/data";

// SSG: 빌드할 때 데이터를 조회해 HTML을 만들어 두고, 모든 요청에 같은 파일을 보낸다.
export default async function SsgPage() {
  "use cache";
  // 30일 동안 다시 만들지 않는다 = 사실상 다음 배포까지 고정
  cacheLife("max");

  const [product, reviews] = await Promise.all([getProduct(), getReviews()]);

  return (
    <div className="space-y-3">
      <ProductHeader />
      <PriceBox product={product} />
      <ReviewList reviews={reviews} />
    </div>
  );
}
