import { useEffect, useEffectEvent, useRef, type RefObject } from "react";

/**
 * 감시용 요소(sentinel)가 스크롤 영역 근처에 들어오면 onLoadMore를 호출한다.
 *
 * - enabled가 false면 옵저버를 해제한다 (요청 중, 에러, 마지막 페이지).
 * - pageCount가 늘 때마다 옵저버를 다시 연결한다. IntersectionObserver는 보임 상태가 '바뀔 때'만
 *   콜백을 부르므로, 새 페이지를 붙여도 sentinel이 계속 보이면(화면이 덜 찼으면) 다시 불리지 않는다.
 *   새로 연결하면 현재 상태로 콜백이 한 번 실행되어 이 경우에도 다음 페이지를 불러온다.
 */
export function useLoadMore(
  onLoadMore: () => void,
  {
    enabled,
    pageCount,
    rootRef,
    onCallback,
  }: {
    enabled: boolean;
    pageCount: number;
    /** 스크롤이 일어나는 요소. 페이지 전체가 아니라 박스 안에서 스크롤되면 root로 지정해야 한다. */
    rootRef: RefObject<HTMLElement | null>;
    /** 콜백 실행 횟수 측정용 */
    onCallback?: () => void;
  },
) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const handleIntersect = useEffectEvent((isIntersecting: boolean) => {
    onCallback?.();
    if (isIntersecting) onLoadMore();
  });

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!enabled || !sentinel) return;

    const observer = new IntersectionObserver(([entry]) => handleIntersect(entry.isIntersecting), {
      root: rootRef.current,
      // 바닥 600px 전에 미리 요청한다
      rootMargin: "0px 0px 600px 0px",
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, pageCount, rootRef]);

  return sentinelRef;
}
