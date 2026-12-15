"use client";

import { createContext, useContext, useEffect, useRef, type ComponentType } from "react";

export type LogType = "impression" | "click" | "exposure";

/** 이벤트를 기록하는 함수. 실제 서비스라면 분석 SDK 호출이 들어갈 자리다. */
export const LogContext = createContext<(type: LogType, text: string, meta?: string) => void>(() => {});

/** 컴포넌트가 화면에 50% 이상 보이면 노출을 한 번만 기록하고, 클릭도 기록한다. */
export function withImpressionLog<P extends object>(Component: ComponentType<P>, { name }: { name: string }) {
  function WithImpressionLog(props: P & { logId: string }) {
    const { logId, ...rest } = props;
    const log = useContext(LogContext);
    const ref = useRef<HTMLDivElement>(null);
    const logged = useRef(false);

    useEffect(() => {
      const element = ref.current;
      if (!element) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          // 50% 이상 보이고 아직 기록하지 않았을 때만 한 번 기록한다
          if (entry.isIntersecting && !logged.current) {
            logged.current = true;
            log("impression", `노출: ${name} #${logId}`);
            observer.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      observer.observe(element);
      return () => observer.disconnect();
    }, [log, logId]);

    return (
      <div ref={ref} onClick={() => log("click", `클릭: ${name} #${logId}`)}>
        <Component {...(rest as unknown as P)} />
      </div>
    );
  }
  WithImpressionLog.displayName = `withImpressionLog(${name})`;
  return WithImpressionLog;
}
