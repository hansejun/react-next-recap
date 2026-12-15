"use client";

import { useEffect, useState, type RefObject } from "react";

/** ref 안에서 selector에 맞는 요소 수를 센다. DOM이 바뀔 때마다 다시 센다. (지표 패널용) */
export function useDomCount(ref: RefObject<HTMLElement | null>, selector: string) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const update = () => setCount(root.querySelectorAll(selector).length);
    const frame = requestAnimationFrame(update);
    const observer = new MutationObserver(update);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [ref, selector]);

  return count;
}
