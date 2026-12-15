import { ReshapeCounter } from "../_components/reshape-counter";

// ul 안의 div는 규칙 위반이지만, 파서가 고치지 않는다. 구조가 그대로라 하이드레이션은 통과한다.
// 개발 모드에서는 React가 경고를 띄운다.
export default function InvalidNestingListDivPage() {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="text-xs text-neutral-500">
        <p>장바구니 (정적 글)</p>
      </div>
      <ul id="cart" data-probe="list" className="list-disc pl-5">
        <div data-expect-parent="cart">토트백</div>
        <div data-expect-parent="cart">머그컵</div>
      </ul>
      <ReshapeCounter />
    </div>
  );
}
