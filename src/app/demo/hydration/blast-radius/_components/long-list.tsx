"use client";

// 행마다 계산을 해서 하이드레이션(또는 다시 그리기)을 일부러 무겁게 만든 긴 목록
function score(seed: number) {
  let value = seed;
  for (let i = 0; i < 150_000; i++) value = (value * 31 + i) % 9973;
  return value;
}

export function LongList() {
  const rows = Array.from({ length: 600 }, (_, i) => ({ id: i + 1, score: score(i + 1) }));

  return (
    <ul data-probe="list" className="h-32 overflow-auto rounded border border-neutral-200 text-xs">
      {rows.map((row) => (
        <li key={row.id} className="flex justify-between border-b border-neutral-100 px-2 py-1">
          <span>상품 {row.id}</span>
          <span className="text-neutral-500">점수 {row.score}</span>
        </li>
      ))}
    </ul>
  );
}
