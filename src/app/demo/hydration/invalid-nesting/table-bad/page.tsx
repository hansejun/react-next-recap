import { ReshapeCounter } from "../_components/reshape-counter";

// tbody 없이 tr을 바로 둔다. 파서는 tr을 위해 tbody를 자동으로 끼워 넣는다.
export default function InvalidNestingTableBadPage() {
  return (
    <div className="space-y-3">
      <div data-probe="article" className="text-xs text-neutral-500">
        <p>주문 내역 (정적 글)</p>
      </div>
      <table id="orders" data-probe="table" className="w-full text-left">
        <tr data-expect-parent="orders">
          <td>토트백</td>
          <td>29,000원</td>
        </tr>
        <tr data-expect-parent="orders">
          <td>머그컵</td>
          <td>12,000원</td>
        </tr>
      </table>
      <ReshapeCounter />
    </div>
  );
}
