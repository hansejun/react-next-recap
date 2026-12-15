// 두 변형이 함께 쓰는 화면. 데이터를 어디서 가져오는지는 변형(bad/good)이 정한다.

const BUTTON =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100";

export function FavoriteButtonView({
  items,
  onAdd,
  onClear,
}: {
  items: string[];
  onAdd: () => void;
  onClear: () => void;
}) {
  return (
    <section className="space-y-2 rounded-md border border-neutral-200 p-3">
      <p className="text-xs font-semibold text-neutral-500">위젯 A: 즐겨찾기 버튼</p>
      <div className="flex gap-2">
        <button type="button" data-action="add" onClick={onAdd} className={BUTTON}>
          즐겨찾기 추가
        </button>
        <button type="button" data-action="clear" onClick={onClear} className={BUTTON}>
          비우기
        </button>
      </div>
      <p className="text-xs text-neutral-500">
        버튼이 아는 목록: <span data-stat="buttonCount">{items.length}</span>개
      </p>
    </section>
  );
}

export function FavoriteBadgeView({ items }: { items: string[] }) {
  return (
    <section className="space-y-2 rounded-md border border-neutral-200 p-3">
      <p className="text-xs font-semibold text-neutral-500">위젯 B: 즐겨찾기 개수 배지</p>
      <p className="text-sm">
        즐겨찾기 <span data-stat="count" className="font-mono font-semibold">{items.length}</span>개
      </p>
    </section>
  );
}
