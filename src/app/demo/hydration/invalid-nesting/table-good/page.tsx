import { ReshapeCounter } from "../_components/reshape-counter";

// tbody를 명시한다. 서버 HTML과 파싱 결과가 같다.
export default function InvalidNestingTableGoodPage() {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="text-xs text-neutral-500">
        <p>주문 내역 (정적 글)</p>
      </div>
      <table data-probe="table" className="w-full text-left">
        <tbody id="orders">
          <tr data-expect-parent="orders">
            <td>토트백</td>
            <td>29,000원</td>
          </tr>
          <tr data-expect-parent="orders">
            <td>머그컵</td>
            <td>12,000원</td>
          </tr>
        </tbody>
      </table>
      <ReshapeCounter />
    </div>
  );
}
