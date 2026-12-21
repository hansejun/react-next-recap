// 결제 요약 컴포넌트의 세 가지 구현.
// 명세: 상품 금액이 50,000원 이상이면 배송비 무료, 아니면 3,000원. 결제 금액 = 상품 금액 + 배송비.
// - original: 배송비 계산을 shipping 모듈에서 가져와 쓴다
// - refactored: 계산을 getOrderSummary 하나로 모으고 마크업을 dl로 바꿨다. 화면과 금액은 그대로다
// - buggy: 구조는 original과 같지만 shipping 모듈의 비교가 >= 에서 > 로 바뀌었다

export interface Item {
  name: string;
  price: number;
  quantity: number;
}

/** 테스트가 vi.mock("./shipping")으로 바꿔 끼우는 모듈. 데모에서는 props로 넘겨 흉내 낸다 */
export interface ShippingModule {
  getShippingFee: (subtotal: number) => number;
}

export const shipping: ShippingModule = {
  getShippingFee: (subtotal) => (subtotal >= 50_000 ? 0 : 3_000),
};

const buggyShipping: ShippingModule = {
  // 경계값 버그: 정확히 50,000원이면 무료여야 하는데 배송비가 붙는다
  getShippingFee: (subtotal) => (subtotal > 50_000 ? 0 : 3_000),
};

const sumPrices = (items: Item[]) => items.reduce((sum, item) => sum + item.price * item.quantity, 0);
const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;

interface SummaryProps {
  items: Item[];
  shipping: ShippingModule;
}

const row = "flex justify-between gap-4";

function PriceSummaryOriginal({ items, shipping }: SummaryProps) {
  const subtotal = sumPrices(items);
  const fee = shipping.getShippingFee(subtotal);
  return (
    <div className="summary space-y-1">
      <div className={row}>
        <span>상품 금액</span>
        <span>{won(subtotal)}</span>
      </div>
      <div className={row}>
        <span>배송비</span>
        <span className="fee">{fee === 0 ? "무료" : won(fee)}</span>
      </div>
      <div className={`${row} font-semibold`}>
        <span>결제 금액</span>
        <span>{won(subtotal + fee)}</span>
      </div>
    </div>
  );
}

// 리팩터링: 금액 계산을 한곳에 모으고 shipping 모듈을 더 이상 쓰지 않는다
function getOrderSummary(items: Item[]) {
  const subtotal = sumPrices(items);
  const fee = subtotal >= 50_000 ? 0 : 3_000;
  return { subtotal, fee, total: subtotal + fee };
}

function PriceSummaryRefactored({ items }: SummaryProps) {
  const { subtotal, fee, total } = getOrderSummary(items);
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
      <dt>상품 금액</dt>
      <dd>{won(subtotal)}</dd>
      <dt>배송비</dt>
      <dd>{fee === 0 ? "무료" : won(fee)}</dd>
      <dt className="font-semibold">결제 금액</dt>
      <dd className="font-semibold">{won(total)}</dd>
    </dl>
  );
}

export type VariantId = "original" | "refactored" | "buggy";

export const VARIANTS: Record<
  VariantId,
  { label: string; Component: (props: SummaryProps) => React.ReactNode; shipping: ShippingModule }
> = {
  original: { label: "원래 구현", Component: PriceSummaryOriginal, shipping },
  refactored: { label: "리팩터링한 구현", Component: PriceSummaryRefactored, shipping },
  buggy: { label: "경계값 버그가 생긴 구현", Component: PriceSummaryOriginal, shipping: buggyShipping },
};
