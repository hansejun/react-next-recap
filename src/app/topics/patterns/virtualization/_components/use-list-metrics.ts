import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export interface ListValues {
  rows: number;
  nodes: number;
  renderMs: number | null;
  longTaskMax: number;
  longTaskSum: number;
  longTaskCount: number;
}

const INITIAL: ListValues = { rows: 0, nodes: 0, renderMs: null, longTaskMax: 0, longTaskSum: 0, longTaskCount: 0 };

/**
 * 목록 데모의 지표를 모은다.
 * - DOM의 행·노드 수: 250ms마다 컨테이너를 직접 센다
 * - 초기 렌더 시간: begin()으로 기록한 이벤트 시각부터 count 변경 후 다음 프레임이 그려진 직후까지
 * - Long Task: PerformanceObserver로 관찰하고 begin()·reset()에서 비운다
 */
export function useListMetrics(containerRef: RefObject<HTMLElement | null>, count: number) {
  const store = useRef({ startAt: null as number | null, renderMs: null as number | null, max: 0, sum: 0, n: 0 });
  const [values, setValues] = useState<ListValues>(INITIAL);

  useEffect(() => {
    const s = store.current;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        s.max = Math.max(s.max, entry.duration);
        s.sum += entry.duration;
        s.n += 1;
      }
    });
    try {
      observer.observe({ type: "longtask" });
    } catch {
      // longtask를 지원하지 않는 브라우저에서는 0으로 남는다
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const s = store.current;
    const startAt = s.startAt;
    if (startAt === null) return;
    let timer: number | undefined;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        s.renderMs = performance.now() - startAt;
        s.startAt = null;
      }, 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [count]);

  useEffect(() => {
    const s = store.current;
    const timer = setInterval(() => {
      const el = containerRef.current;
      setValues({
        rows: el ? el.querySelectorAll("[data-row]").length : 0,
        nodes: el ? el.querySelectorAll("*").length : 0,
        renderMs: s.renderMs,
        longTaskMax: s.max,
        longTaskSum: s.sum,
        longTaskCount: s.n,
      });
    }, 250);
    return () => clearInterval(timer);
  }, [containerRef]);

  /** 행 수를 바꾸는 이벤트 핸들러에서 호출한다 */
  const begin = useCallback((eventTime: number) => {
    const s = store.current;
    s.startAt = eventTime;
    s.renderMs = null;
    s.max = 0;
    s.sum = 0;
    s.n = 0;
  }, []);

  const reset = useCallback(() => {
    const s = store.current;
    s.max = 0;
    s.sum = 0;
    s.n = 0;
  }, []);

  return { values, begin, reset };
}
