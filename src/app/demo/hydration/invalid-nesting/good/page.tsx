import { InlineBadge } from "../_components/badge";
import { ReshapeCounter } from "../_components/reshape-counter";

// 개선 후: 배지는 span, 카드 링크는 제목 링크를 ::after로 카드 전체에 펼친다(stretched link).
// 판매자 링크는 z-10으로 그 위에 올려 따로 클릭된다. 링크가 중첩되지 않는다.
export default function InvalidNestingGoodPage() {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="text-xs text-neutral-500">
        <p>오늘의 추천 상품 (이 영역은 중첩과 무관한 정적 글입니다)</p>
      </div>
      <section data-probe="card" className="relative rounded border border-neutral-300 bg-neutral-50 p-3">
        <h2 className="font-semibold">
          <a href="#product" className="after:absolute after:inset-0">
            캔버스 토트백
          </a>
        </h2>
        <div id="card-desc" className="text-neutral-600">
          <InlineBadge />
          가볍고 튼튼한 데일리 가방
        </div>
        <a id="seller-link" href="#seller" className="relative z-10 text-xs text-blue-600 underline">
          판매자: 모노샵
        </a>
      </section>
      <ReshapeCounter />
    </div>
  );
}
