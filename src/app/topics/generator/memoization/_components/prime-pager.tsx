"use client";

import { useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { firstPrimes, memoSequence, primeSequence, type Counter } from "./primes";

export type PagerVariant = "naive" | "memo";

export const PAGE_SIZE = 500;
export const LAST_PAGE = 20;

const VARIANT_LABEL: Record<PagerVariant, string> = {
  naive: "firstPrimes(page × 500).slice(...)",
  memo: "memoSequence(primeSequence()).slice(...)",
};

interface PagerState {
  page: number;
  items: number[];
  divisions: number;
  totalMs: number;
  lastMs: number;
}

/** 변형별 계산기. 버튼을 누를 때마다 새로 만들지 않도록 컴포넌트 밖에서 만든다. */
function createSource(variant: PagerVariant) {
  const counter: Counter = { divisions: 0 };
  if (variant === "naive") {
    // 페이지를 넘길 때마다 1번째 소수부터 다시 계산한다
    return { counter, page: (page: number) => firstPrimes(page * PAGE_SIZE, counter).slice((page - 1) * PAGE_SIZE) };
  }
  // 하나의 제너레이터를 계속 이어 쓰고, 꺼낸 값은 캐시에 쌓는다
  const primes = memoSequence(primeSequence(counter));
  return { counter, page: (page: number) => primes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

export function PrimePager({ variant }: { variant: PagerVariant }) {
  const [source, setSource] = useState(() => createSource(variant));
  const [state, setState] = useState<PagerState | null>(null);

  /** 지금 페이지에서 target 페이지까지 한 장씩 넘긴다 */
  const goTo = (target: number) => {
    let current = state ?? { page: 0, items: [], divisions: 0, totalMs: 0, lastMs: 0 };
    for (let page = current.page + 1; page <= target; page++) {
      const start = performance.now();
      const items = source.page(page);
      const elapsed = performance.now() - start;
      current = {
        page,
        items,
        divisions: source.counter.divisions,
        totalMs: current.totalMs + elapsed,
        lastMs: elapsed,
      };
    }
    setState(current);
  };

  const reset = () => {
    setSource(createSource(variant));
    setState(null);
  };

  const page = state?.page ?? 0;

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-action={`next-${variant}`}
          onClick={() => goTo(page + 1)}
          disabled={page >= LAST_PAGE}
          className={buttonClass}
        >
          다음 페이지
        </button>
        <button
          type="button"
          data-action={`last-${variant}`}
          onClick={() => goTo(LAST_PAGE)}
          disabled={page >= LAST_PAGE}
          className={buttonClass}
        >
          {LAST_PAGE}페이지까지 넘기기
        </button>
        <button type="button" onClick={reset} className="text-xs text-neutral-500 underline underline-offset-2">
          처음부터
        </button>
        <span className="ml-auto text-xs text-neutral-500">
          {page} / {LAST_PAGE} 페이지
        </span>
      </div>
      <p className="h-10 overflow-hidden break-all font-mono text-[11px] leading-5 text-neutral-500">
        {state ? `${state.items.slice(0, 40).join(", ")} …` : "페이지를 넘기면 소수가 500개씩 나온다."}
      </p>
      <StatGrid
        stats={[
          { metric: "divisions", id: `divisions-${variant}`, value: state ? fmt(state.divisions) : null },
          { metric: "computeTime", id: `total-${variant}`, value: state ? `${state.totalMs.toFixed(1)}ms` : null },
          { metric: "lastPageTime", id: `last-${variant}`, value: state ? `${state.lastMs.toFixed(1)}ms` : null },
        ]}
      />
    </DemoCard>
  );
}
