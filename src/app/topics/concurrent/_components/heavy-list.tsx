import { memo } from "react";

const ITEM_COUNT = 250;
const DELAY_PER_ITEM_MS = 1;

// 지정한 시간 동안 메인 스레드를 점유한다 (무거운 연산 흉내, 학습용으로 의도한 비순수 동작)
function blockMainThread(ms: number) {
  const start = performance.now();
  while (performance.now() - start < ms) {
    // 의도적으로 아무것도 하지 않음
  }
}

// 렌더링이 느린 항목을 흉내 낸다. 항목 하나당 약 1ms 동안 메인 스레드를 점유한다.
function SlowItem({ query, index }: { query: string; index: number }) {
  blockMainThread(DELAY_PER_ITEM_MS);

  return (
    <li className="border-b border-neutral-100 px-3 py-1.5 text-sm dark:border-neutral-900">
      <span className="mr-2 font-mono text-xs text-neutral-400">#{index + 1}</span>
      검색어 <strong>&quot;{query}&quot;</strong>에 대한 결과
    </li>
  );
}

/**
 * 렌더링에 약 250ms가 걸리는 무거운 목록.
 *
 * memo로 감싸 query가 바뀌지 않으면 다시 렌더링하지 않는다.
 * useDeferredValue가 효과를 내려면 이 memo가 필수다.
 * (부모가 긴급 렌더링을 할 때 이전 query로는 렌더링을 건너뛰어야 하기 때문)
 */
export const HeavyList = memo(function HeavyList({ query }: { query: string }) {
  if (query === "") {
    return <p className="p-3 text-sm text-neutral-500">검색어를 입력하세요.</p>;
  }

  const items = Array.from({ length: ITEM_COUNT }, (_, index) => (
    <SlowItem key={index} query={query} index={index} />
  ));

  return <ul className="max-h-96 overflow-y-auto">{items}</ul>;
});
