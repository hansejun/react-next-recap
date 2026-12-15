// 아토믹 디자인 예제(상품 목록 화면)의 컴포넌트 목록.
// 트리 뷰어 데모와 성과 지표가 같은 목록에서 값을 세므로 글의 숫자와 데모가 어긋나지 않는다.

export type Level = "atom" | "molecule" | "organism" | "template" | "page";
export type Structure = "bad" | "good";
export type Domain = "상품 검색 API" | "장바구니 store" | "회원 할인 정책";

export interface ComponentNode {
  name: string;
  level: Level;
  /** 이 컴포넌트가 조합해서 쓰는 하위 컴포넌트 */
  uses: string[];
  /** 이 컴포넌트가 직접 알고 있는 도메인 지식(API, store, 정책) */
  domain: Domain[];
  /** 다른 컴포넌트를 복사해 변형한 경우 원본 이름 */
  variantOf?: string;
}

export const LEVELS: { level: Level; label: string }[] = [
  { level: "atom", label: "atoms" },
  { level: "molecule", label: "molecules" },
  { level: "organism", label: "organisms" },
  { level: "template", label: "templates" },
  { level: "page", label: "pages" },
];

/** atoms·molecules는 도메인을 몰라야 한다. organisms부터 도메인 지식이 들어갈 수 있다. */
export const isLowLevel = (level: Level) => level === "atom" || level === "molecule";

export const TREE: Record<Structure, ComponentNode[]> = {
  bad: [
    { name: "Button", level: "atom", uses: [], domain: [] },
    { name: "Input", level: "atom", uses: [], domain: [] },
    // 가격 표시 안에서 회원 등급별 할인을 계산한다
    { name: "PriceText", level: "atom", uses: [], domain: ["회원 할인 정책"] },
    // Button을 복사해 만든 변형들. 장바구니 store를 직접 안다
    { name: "BuyButton", level: "atom", uses: [], domain: ["장바구니 store"], variantOf: "Button" },
    { name: "CartButton", level: "atom", uses: [], domain: ["장바구니 store"], variantOf: "Button" },
    // 검색 필드가 상품 검색 API를 호출하고 장바구니 상태도 건드린다
    { name: "SearchField", level: "molecule", uses: ["Input", "Button"], domain: ["상품 검색 API", "장바구니 store"] },
    { name: "ProductCard", level: "organism", uses: ["PriceText", "BuyButton", "CartButton"], domain: [] },
    { name: "Header", level: "organism", uses: ["SearchField", "CartButton"], domain: [] },
    { name: "ProductListTemplate", level: "template", uses: ["Header", "ProductCard"], domain: [] },
    { name: "ProductsPage", level: "page", uses: ["ProductListTemplate"], domain: [] },
  ],
  good: [
    { name: "Button", level: "atom", uses: [], domain: [] },
    { name: "Input", level: "atom", uses: [], domain: [] },
    { name: "PriceText", level: "atom", uses: [], domain: [] },
    { name: "SearchField", level: "molecule", uses: ["Input", "Button"], domain: [] },
    // 도메인 지식은 organisms 이상(또는 그 안의 훅)으로 올린다
    { name: "ProductCard", level: "organism", uses: ["PriceText", "Button"], domain: ["회원 할인 정책"] },
    { name: "ProductSearchBar", level: "organism", uses: ["SearchField"], domain: ["상품 검색 API"] },
    { name: "Header", level: "organism", uses: ["ProductSearchBar", "Button"], domain: ["장바구니 store"] },
    { name: "ProductListTemplate", level: "template", uses: ["Header", "ProductCard"], domain: [] },
    { name: "ProductsPage", level: "page", uses: ["ProductListTemplate"], domain: [] },
  ],
};

function find(structure: Structure, name: string) {
  return TREE[structure].find((node) => node.name === name);
}

/** name과 그 아래로 딸려 오는 모든 하위 컴포넌트 이름 */
export function subtree(structure: Structure, name: string): Set<string> {
  const result = new Set<string>();
  const visit = (current: string) => {
    if (result.has(current)) return;
    result.add(current);
    find(structure, current)?.uses.forEach(visit);
  };
  visit(name);
  return result;
}

/** name을 다른 화면으로 가져갈 때 함께 따라오는 도메인 의존 */
export function transitiveDomain(structure: Structure, name: string): Domain[] {
  const domains = new Set<Domain>();
  for (const member of subtree(structure, name)) {
    find(structure, member)?.domain.forEach((d) => domains.add(d));
  }
  return [...domains];
}

/** 재사용 대상으로 삼는 컴포넌트 (관리자 페이지에서 그대로 쓰고 싶은 검색 필드) */
export const REUSE_TARGET = "SearchField";

export function countMetrics(structure: Structure) {
  const nodes = TREE[structure];
  const lowLevel = nodes.filter((node) => isLowLevel(node.level));
  const reusable = lowLevel.filter((node) => transitiveDomain(structure, node.name).length === 0);
  return {
    domainMixed: lowLevel.filter((node) => node.domain.length > 0).length,
    lowLevelTotal: lowLevel.length,
    reusableCount: reusable.length,
    reusableRatio: Math.round((reusable.length / lowLevel.length) * 100),
    followedDeps: transitiveDomain(structure, REUSE_TARGET).length,
    duplicateVariants: nodes.filter((node) => node.variantOf).length,
  };
}
