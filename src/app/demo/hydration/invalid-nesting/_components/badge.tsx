// 배지 컴포넌트. 블록 요소(div)를 반환해서 p 안에 놓으면 문제가 된다.
export function BlockBadge() {
  return (
    <div data-expect-parent="card-desc" className="my-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
      신상
    </div>
  );
}

// 같은 모양을 인라인 요소(span)로 만든 것. p 안에 놓아도 된다.
export function InlineBadge() {
  return (
    <span className="mr-1 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
      신상
    </span>
  );
}
