import { ViewportGood } from "../../_components/viewport-views";

export default function Page() {
  return (
    <div className="space-y-3">
      <div data-probe="article">
        <h1 className="font-semibold">상품 상세</h1>
        <p className="text-xs text-neutral-500">화면 크기와 상관없는 정적 영역입니다.</p>
      </div>
      <div data-probe="viewport">
        <ViewportGood />
      </div>
    </div>
  );
}
