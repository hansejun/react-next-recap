import type { ReactNode } from "react";

// 화면 네 곳이 함께 쓰는 상품 카드. 같은 요구사항("장보기 화면에 도착 시간 표시")을 두 구조에서 각각 반영한다.

export interface Product {
  name: string;
  price: number;
  /** 도착 예정 시간. 상품 API가 모든 화면에 똑같이 내려준다 */
  arrival: string;
}

export const PRODUCT: Product = { name: "선크림 50ml", price: 18_000, arrival: "오늘 저녁 도착" };

export type Screen = "장보기" | "랭킹" | "최근 본 상품" | "주문 내역";
export const SCREENS: Screen[] = ["장보기", "랭킹", "최근 본 상품", "주문 내역"];

/** 표현만 맡는 작은 컴포넌트. 어느 화면에서 쓰이는지 모른다 */
const Card = ({ children }: { children: ReactNode }) => <div className="space-y-0.5 text-sm leading-5">{children}</div>;
const Name = ({ children }: { children: ReactNode }) => <p className="font-medium">{children}</p>;
const Price = ({ value }: { value: number }) => <p className="font-mono text-xs">{value.toLocaleString("ko-KR")}원</p>;
const Arrival = ({ children }: { children: ReactNode }) => <p className="text-xs font-semibold">{children}</p>;

/** 카드 하나가 모든 화면을 맡는 구조. 데이터가 있으면 보여 주도록 고쳤다 */
function SharedCard({ product, updated }: { product: Product; updated: boolean }) {
  return (
    <Card>
      <Name>{product.name}</Name>
      <Price value={product.price} />
      {updated && product.arrival && <Arrival>{product.arrival}</Arrival>}
    </Card>
  );
}

/** 화면마다 작은 컴포넌트를 조합하는 구조. 장보기 화면의 조합에만 한 줄을 더했다 */
function ComposedCard({ screen, product, updated }: { screen: Screen; product: Product; updated: boolean }) {
  return (
    <Card>
      <Name>{product.name}</Name>
      <Price value={product.price} />
      {screen === "장보기" && updated && <Arrival>{product.arrival}</Arrival>}
    </Card>
  );
}

export const STRUCTURES = [
  {
    id: "shared",
    name: "카드 하나를 함께 사용",
    render: (_screen: Screen, updated: boolean) => <SharedCard product={PRODUCT} updated={updated} />,
  },
  {
    id: "composed",
    name: "화면마다 조합",
    render: (screen: Screen, updated: boolean) => <ComposedCard screen={screen} product={PRODUCT} updated={updated} />,
  },
];
