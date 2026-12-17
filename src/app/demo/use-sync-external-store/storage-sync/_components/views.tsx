// 두 변형이 함께 쓰는 화면. 데이터를 어디서 가져오는지는 변형(bad/good)이 정한다.

// 이 화면은 항상 흰 배경(라이트)으로 띄운다. 처음 눌러 볼 버튼만 채운다.
const BUTTON =
  "h-9 rounded-md border border-neutral-400 px-3 text-sm font-medium text-neutral-900 hover:bg-neutral-100";
const PRIMARY =
  "h-9 rounded-md border border-neutral-900 bg-neutral-900 px-3 text-sm font-medium text-white hover:opacity-85";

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
      <p className="text-sm font-semibold text-neutral-700">위젯 A: 즐겨찾기 버튼</p>
      <div className="flex gap-2">
        <button type="button" data-action="add" onClick={onAdd} className={PRIMARY}>
          즐겨찾기 추가
        </button>
        <button type="button" data-action="clear" onClick={onClear} className={BUTTON}>
          비우기
        </button>
      </div>
      <p className="text-sm text-neutral-600">
        버튼이 아는 목록: <span data-stat="buttonCount" className="font-mono text-base font-semibold text-neutral-900">{items.length}</span>개
      </p>
    </section>
  );
}

export function FavoriteBadgeView({ items }: { items: string[] }) {
  return (
    <section className="space-y-2 rounded-md border border-neutral-200 p-3">
      <p className="text-sm font-semibold text-neutral-700">위젯 B: 즐겨찾기 개수 배지</p>
      <p className="text-sm">
        즐겨찾기 <span data-stat="count" className="font-mono text-base font-semibold">{items.length}</span>개
      </p>
    </section>
  );
}
