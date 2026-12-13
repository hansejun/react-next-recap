"use client";

import { useEffect, useState } from "react";
import type { Product, Reviews } from "../_lib/data";
import { PriceBox, PriceSkeleton, ProductHeader, ReviewList, ReviewsSkeleton } from "./product-view";

/**
 * 브라우저에서 데이터를 가져와 그리는 상품 화면 (CSR).
 * 마운트된 뒤에야 요청을 시작하므로, JS를 내려받아 실행하기 전에는 데이터가 올 수 없다.
 */
export function ClientProduct() {
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Reviews | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch("/demo/rendering/api/product")
      .then((res) => res.json())
      .then((data) => !ignore && setProduct(data));
    fetch("/demo/rendering/api/reviews")
      .then((res) => res.json())
      .then((data) => !ignore && setReviews(data));
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-3">
      <ProductHeader />
      {product ? <PriceBox product={product} /> : <PriceSkeleton />}
      {reviews ? <ReviewList reviews={reviews} /> : <ReviewsSkeleton />}
    </div>
  );
}
