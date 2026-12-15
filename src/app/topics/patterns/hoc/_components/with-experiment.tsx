"use client";

import { useContext, useEffect, type ComponentType } from "react";
import { LogContext } from "./with-impression-log";

/** 실험 이름과 사용자 id를 섞어 해시한다. 같은 입력이면 항상 같은 결과다 (렌더 중 Math.random 금지). */
export function assignVariant(userId: string, experiment: string): "A" | "B" {
  let hash = 5381;
  for (const char of `${experiment}:${userId}`) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash % 2 === 0 ? "A" : "B";
}

/** 사용자 id로 변형을 배정해 A 또는 B를 렌더하고, 노출을 기록한다. */
export function withExperiment<P extends object>(
  VariantA: ComponentType<P>,
  VariantB: ComponentType<P>,
  { experiment }: { experiment: string },
) {
  function WithExperiment(props: P & { userId: string }) {
    const { userId, ...rest } = props;
    const log = useContext(LogContext);
    const variant = assignVariant(userId, experiment);

    // 노출은 렌더 중이 아니라 effect에서 기록한다
    useEffect(() => {
      log("exposure", `노출: ${experiment} → ${variant} (user ${userId})`, `${userId}|${variant}`);
    }, [log, userId, variant]);

    const Variant = variant === "A" ? VariantA : VariantB;
    return <Variant {...(rest as unknown as P)} />;
  }
  WithExperiment.displayName = `withExperiment(${experiment})`;
  return WithExperiment;
}
