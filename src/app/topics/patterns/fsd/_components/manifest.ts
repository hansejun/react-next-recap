// FSD 예제(쇼핑몰)의 파일 목록과 import 관계.
// 폴더 뷰어 데모와 성과 지표가 같은 목록에서 값을 세므로 글의 숫자와 데모가 어긋나지 않는다.

export type Structure = "bad" | "good";
export type Layer = "app" | "pages" | "widgets" | "features" | "entities" | "shared";

/** 위에서 아래 순서. 위 레이어만 아래 레이어를 import할 수 있다. */
export const LAYER_ORDER: Layer[] = ["app", "pages", "widgets", "features", "entities", "shared"];

export interface FileNode {
  /** src 기준 경로 */
  path: string;
  /** 이 파일이 개념상 속하는 레이어 (종류별 폴더 구조에서는 파일 위치와 무관하다) */
  layer: Layer;
  slice?: string;
  /** "폴더 수"를 셀 때 쓰는 단위: bad는 최상위 폴더, good는 슬라이스 폴더 */
  folder: string;
  /** 어느 기능에 속하는 파일인가 */
  feature?: "add-to-cart";
  /** 슬라이스의 공개 API(index.ts)인가 */
  publicApi?: boolean;
  imports: string[];
}

export const FEATURE_NAME = "add-to-cart";

export const FILES: Record<Structure, FileNode[]> = {
  bad: [
    {
      path: "components/ProductCard.tsx",
      layer: "widgets",
      slice: "product-card",
      folder: "components",
      imports: ["components/AddToCartButton.tsx", "utils/formatPrice.ts"],
    },
    {
      path: "components/AddToCartButton.tsx",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "components",
      feature: FEATURE_NAME,
      imports: ["hooks/useAddToCart.ts"],
    },
    {
      path: "components/CartBadge.tsx",
      layer: "widgets",
      slice: "header",
      folder: "components",
      imports: ["store/cartStore.ts"],
    },
    {
      path: "hooks/useAddToCart.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "hooks",
      feature: FEATURE_NAME,
      imports: ["api/cart.ts", "utils/cartLimit.ts", "store/cartStore.ts"],
    },
    {
      path: "hooks/useProducts.ts",
      layer: "entities",
      slice: "product",
      folder: "hooks",
      // 타입 하나를 가져오려고 위 레이어의 컴포넌트를 import한다
      imports: ["api/products.ts", "components/ProductCard.tsx"],
    },
    {
      path: "api/cart.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "api",
      feature: FEATURE_NAME,
      imports: [],
    },
    { path: "api/products.ts", layer: "entities", slice: "product", folder: "api", imports: [] },
    {
      path: "store/cartStore.ts",
      layer: "entities",
      slice: "cart",
      folder: "store",
      // 서버와 동기화하려고 기능(features)의 API를 직접 부른다 → 순환 의존의 시작
      imports: ["api/cart.ts"],
    },
    {
      path: "utils/cartLimit.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "utils",
      feature: FEATURE_NAME,
      imports: [],
    },
    {
      path: "utils/formatPrice.ts",
      layer: "shared",
      folder: "utils",
      // 쿠폰 표시 때문에 장바구니 store를 읽는다
      imports: ["store/cartStore.ts"],
    },
  ],
  good: [
    {
      path: "widgets/product-card/ui/product-card.tsx",
      layer: "widgets",
      slice: "product-card",
      folder: "widgets/product-card",
      imports: ["features/add-to-cart/index.ts", "entities/product/index.ts", "shared/lib/format-price.ts"],
    },
    {
      path: "widgets/product-card/index.ts",
      layer: "widgets",
      slice: "product-card",
      folder: "widgets/product-card",
      publicApi: true,
      imports: [],
    },
    {
      path: "widgets/header/ui/cart-badge.tsx",
      layer: "widgets",
      slice: "header",
      folder: "widgets/header",
      imports: ["entities/cart/index.ts"],
    },
    {
      path: "widgets/header/index.ts",
      layer: "widgets",
      slice: "header",
      folder: "widgets/header",
      publicApi: true,
      imports: [],
    },
    {
      path: "features/add-to-cart/ui/add-to-cart-button.tsx",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "features/add-to-cart",
      feature: FEATURE_NAME,
      imports: ["features/add-to-cart/model/use-add-to-cart.ts"],
    },
    {
      path: "features/add-to-cart/model/use-add-to-cart.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "features/add-to-cart",
      feature: FEATURE_NAME,
      imports: [
        "features/add-to-cart/api/add-item.ts",
        "features/add-to-cart/model/cart-limit.ts",
        "entities/cart/index.ts",
      ],
    },
    {
      path: "features/add-to-cart/model/cart-limit.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "features/add-to-cart",
      feature: FEATURE_NAME,
      imports: [],
    },
    {
      path: "features/add-to-cart/api/add-item.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "features/add-to-cart",
      feature: FEATURE_NAME,
      imports: [],
    },
    {
      path: "features/add-to-cart/index.ts",
      layer: "features",
      slice: FEATURE_NAME,
      folder: "features/add-to-cart",
      feature: FEATURE_NAME,
      publicApi: true,
      imports: [],
    },
    {
      path: "entities/product/api/get-products.ts",
      layer: "entities",
      slice: "product",
      folder: "entities/product",
      imports: [],
    },
    {
      path: "entities/product/model/use-products.ts",
      layer: "entities",
      slice: "product",
      folder: "entities/product",
      imports: ["entities/product/api/get-products.ts"],
    },
    {
      path: "entities/product/index.ts",
      layer: "entities",
      slice: "product",
      folder: "entities/product",
      publicApi: true,
      imports: [],
    },
    {
      path: "entities/cart/model/cart-store.ts",
      layer: "entities",
      slice: "cart",
      folder: "entities/cart",
      imports: [],
    },
    {
      path: "entities/cart/index.ts",
      layer: "entities",
      slice: "cart",
      folder: "entities/cart",
      publicApi: true,
      imports: [],
    },
    {
      path: "shared/lib/format-price.ts",
      layer: "shared",
      folder: "shared/lib",
      imports: [],
    },
  ],
};

function sliceKey(file: FileNode) {
  return file.slice ? `${file.layer}/${file.slice}` : file.layer;
}

function lookup(structure: Structure, path: string) {
  return FILES[structure].find((file) => file.path === path);
}

export interface EdgeStatus {
  /** 아래 레이어가 위 레이어를 import한다 */
  reverse: boolean;
  /** 다른 슬라이스의 공개 API(index.ts)가 아닌 내부 파일을 직접 import한다 */
  deep: boolean;
}

export function edgeStatus(structure: Structure, from: FileNode, to: string): EdgeStatus {
  const target = lookup(structure, to);
  if (!target) return { reverse: false, deep: false };
  const reverse = LAYER_ORDER.indexOf(from.layer) > LAYER_ORDER.indexOf(target.layer);
  // shared는 슬라이스 없이 세그먼트를 직접 import하는 것이 규칙이다
  const crossSlice = target.layer !== "shared" && sliceKey(from) !== sliceKey(target);
  return { reverse, deep: crossSlice && !target.publicApi };
}

/** 기능(add-to-cart) 파일을 바깥에서 import하는 파일 */
export function featureImporters(structure: Structure): FileNode[] {
  const files = FILES[structure];
  return files.filter(
    (file) =>
      !file.feature &&
      file.imports.some((target) => lookup(structure, target)?.feature === FEATURE_NAME),
  );
}

export function countMetrics(structure: Structure) {
  const files = FILES[structure];
  let reverse = 0;
  let deep = 0;
  for (const file of files) {
    for (const target of file.imports) {
      const status = edgeStatus(structure, file, target);
      if (status.reverse) reverse += 1;
      if (status.deep) deep += 1;
    }
  }
  const touchedFolders = new Set(files.filter((f) => f.feature).map((f) => f.folder)).size;
  return {
    touchedFolders,
    reverseImports: reverse,
    deepImports: deep,
    // 기능 파일이 있는 폴더 + 그 기능을 import하고 있어 함께 고쳐야 하는 바깥 파일
    deleteLocations: touchedFolders + featureImporters(structure).length,
  };
}
