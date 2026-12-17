"use client";

import { useEffect, useState } from "react";
import { buttonClass, DemoCard, StatGrid } from "../../_components/demo-ui";

export type ProductsVariant = "object" | "primitive";

const LABEL: Record<ProductsVariant, string> = {
  object: "useEffect(..., [options])",
  primitive: "useEffect(..., [category])",
};

const RUN_MS = 1000;
const stats = {
  object: { renders: 0, requests: 0, until: 0 },
  primitive: { renders: 0, requests: 0, until: 0 },
};

interface Options {
  category: string;
}

/** 20ms 뒤 응답하는 서버를 흉내 낸다. 응답은 매번 새 배열이다. */
function fetchProducts(variant: ProductsVariant, options: Options): Promise<string[]> {
  const current = stats[variant];
  // 데모용 안전장치: 1초가 지나면 응답하지 않아 반복이 끊긴다
  if (performance.now() > current.until) return new Promise(() => {});
  current.requests += 1;
  return new Promise((resolve) =>
    setTimeout(() => resolve([`${options.category} A`, `${options.category} B`]), 20),
  );
}

const countRender = (variant: ProductsVariant) => {
  stats[variant].renders += 1;
};

function ObjectDeps({ category }: Options) {
  const [products, setProducts] = useState<string[]>([]);
  countRender("object");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 매번 바뀌는 의존성을 일부러 만든다
  const options = { category }; // 렌더할 때마다 새 객체

  useEffect(() => {
    fetchProducts("object", options).then(setProducts);
  }, [options]);

  return <ProductList products={products} />;
}

function PrimitiveDeps({ category }: Options) {
  const [products, setProducts] = useState<string[]>([]);
  countRender("primitive");

  useEffect(() => {
    let ignore = false;
    const options = { category }; // 객체는 effect 안에서 만든다
    fetchProducts("primitive", options).then((next) => {
      if (!ignore) setProducts(next);
    });
    return () => {
      ignore = true;
    };
  }, [category]);

  return <ProductList products={products} />;
}

function ProductList({ products }: { products: string[] }) {
  return <p className="text-sm">{products.length ? products.join(", ") : "불러오는 중..."}</p>;
}

export function ProductsDemo({ variant }: { variant: ProductsVariant }) {
  const [runId, setRunId] = useState(0); // 0이면 실행 전
  const [result, setResult] = useState<{ renders: number; requests: number } | null>(null);
  const Products = variant === "object" ? ObjectDeps : PrimitiveDeps;

  const run = () => {
    const current = stats[variant];
    Object.assign(current, { renders: 0, requests: 0, until: performance.now() + RUN_MS });
    setResult(null);
    setRunId((id) => id + 1);
    setTimeout(() => setResult({ renders: current.renders, requests: current.requests }), RUN_MS);
  };

  return (
    <DemoCard label={LABEL[variant]}>
      <button type="button" data-run={variant} onClick={run} className={buttonClass}>
        상품 목록 열기
      </button>
      <div className="min-h-6">{runId > 0 && <Products key={runId} category="원두" />}</div>
      <StatGrid
        stats={[
          {
            metric: "requests",
            id: `requests-${variant}`,
            value: result && `${result.requests}회`,
            warn: (result?.requests ?? 0) > 1,
          },
          {
            metric: "renders",
            id: `renders-${variant}`,
            value: result && `${result.renders}회`,
            warn: (result?.renders ?? 0) > 2,
          },
        ]}
      />
    </DemoCard>
  );
}
