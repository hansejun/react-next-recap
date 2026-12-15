import { useEffect, useState, type RefObject } from "react";

interface Options {
  count: number;
  rowHeight: number;
  overscan?: number;
  scrollRef: RefObject<HTMLElement | null>;
}

/** 고정 높이 가상화. 스크롤 위치에서 "DOM에 둘 행의 범위"를 계산한다. */
export function useVirtualList({ count, rowHeight, overscan = 3, scrollRef }: Options) {
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // 1. 스크롤할 때마다 scrollTop을 state로 가져온다
    const onScroll = () => setScrollTop(el.scrollTop);
    // 2. 뷰포트 높이는 ResizeObserver로 추적한다 (observe 직후에도 한 번 호출된다)
    const observer = new ResizeObserver(() => setViewportHeight(el.clientHeight));
    el.addEventListener("scroll", onScroll, { passive: true });
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [scrollRef]);

  // 3. 화면에 보이는 행의 범위 [first, last)
  const first = Math.min(Math.floor(scrollTop / rowHeight), count);
  const last = Math.min(Math.ceil((scrollTop + viewportHeight) / rowHeight), count);
  // 4. overscan만큼 위아래로 더 둔 렌더 범위 [start, end)
  const start = Math.max(0, first - overscan);
  const end = Math.min(count, last + overscan);

  return { start, end, first, last, totalHeight: count * rowHeight };
}
