import { BlockBadge } from "../_components/badge";
import { ReshapeCounter } from "../_components/reshape-counter";

// 개선 전: 카드 전체가 링크인데 안에 판매자 링크가 있고, 설명 p 안에 div 배지가 있다.
export default function InvalidNestingBadPage() {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="text-xs text-neutral-500">
        <p>오늘의 추천 상품 (이 영역은 중첩과 무관한 정적 글입니다)</p>
      </div>
      <section data-probe="card" className="rounded border border-neutral-300 p-3">
        <a id="card-link" href="#product" className="block rounded bg-neutral-50 p-2">
          <h2 className="font-semibold">캔버스 토트백</h2>
          <p id="card-desc" className="text-neutral-600">
            <BlockBadge />
            가볍고 튼튼한 데일리 가방
          </p>
          <a data-expect-parent="card-link" href="#seller" className="text-xs text-blue-600 underline">
            판매자: 모노샵
          </a>
        </a>
      </section>
      <ReshapeCounter />
    </div>
  );
}
