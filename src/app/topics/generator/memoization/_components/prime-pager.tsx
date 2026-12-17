"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, Meter, Sample, StatGrid, Verdict } from "../../_components/demo-ui";
import { firstPrimes, memoSequence, primeSequence, type Counter } from "./primes";

export type PagerVariant = "naive" | "memo";

export const PAGE_SIZE = 500;
export const LAST_PAGE = 20;

const VARIANT_TITLE: Record<PagerVariant, string> = {
  naive: "매번 처음부터 계산: firstPrimes(page × 500).slice(...)",
  memo: "이어서 계산 + 캐시: memoSequence(primeSequence()).slice(...)",
};

interface PagerState {
  page: number;
  items: number[];
  divisions: number;
  /** 지금까지 새로 계산한 소수의 개수 (페이지마다 합산) */
  computed: number;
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
    let current = state ?? { page: 0, items: [], divisions: 0, computed: 0, totalMs: 0, lastMs: 0 };
    for (let page = current.page + 1; page <= target; page++) {
      const start = performance.now();
      const items = source.page(page);
      const elapsed = performance.now() - start;
      current = {
        page,
        items,
        divisions: source.counter.divisions,
        // naive는 매번 1번째부터 page × 500개를 구하고, memo는 새 페이지의 500개만 더 구한다
        computed: current.computed + (variant === "naive" ? page * PAGE_SIZE : PAGE_SIZE),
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
  const shown = page * PAGE_SIZE;
  const repeated = state !== null && state.computed > shown;
  const tone = state ? (repeated ? "bad" : "good") : "neutral";

  return (
    <LiveDemo
      title={VARIANT_TITLE[variant]}
      task="'20페이지까지 넘기기'를 눌러, 소수 10,000개를 보여 주려고 소수를 몇 개 계산하는지 보세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          처음부터
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton
          variant="primary"
          data-action={`last-${variant}`}
          onClick={() => goTo(LAST_PAGE)}
          disabled={page >= LAST_PAGE}
        >
          {LAST_PAGE}페이지까지 넘기기
        </DemoButton>
        <DemoButton data-action={`next-${variant}`} onClick={() => goTo(page + 1)} disabled={page >= LAST_PAGE}>
          다음 페이지
        </DemoButton>
      </div>
      <Meter
        label="계산한 소수 / 화면에 보여 준 소수"
        valueText={state ? `${fmt(state.computed)}개 / ${fmt(shown)}개` : "- / 0개"}
        ratio={state ? shown / state.computed : 0}
        tone={tone}
      />
      <StatGrid
        stats={[
          { metric: "divisions", id: `divisions-${variant}`, value: state ? fmt(state.divisions) : null, tone },
          { metric: "computeTime", id: `total-${variant}`, value: state ? `${state.totalMs.toFixed(1)}ms` : null },
          { metric: "lastPageTime", id: `last-${variant}`, value: state ? `${state.lastMs.toFixed(1)}ms` : null },
        ]}
      />
      <Sample label={state ? `${page} / ${LAST_PAGE} 페이지의 소수 (앞 24개)` : `0 / ${LAST_PAGE} 페이지`}>
        {state ? `${state.items.slice(0, 24).join(", ")} …` : "페이지를 넘기면 소수가 500개씩 나옵니다."}
      </Sample>
      <Verdict tone={tone}>
        {!state
          ? "아직 넘기기 전입니다. 화면에 보여 준 소수와 계산한 소수가 같을수록 낭비가 없는 것입니다."
          : repeated
            ? `${page}페이지까지 보여 준 소수는 ${fmt(shown)}개인데 계산한 소수는 ${fmt(state.computed)}개(${(state.computed / shown).toFixed(1)}배)입니다. 페이지를 넘길 때마다 앞의 소수를 다시 계산했기 때문입니다. 뒤 페이지일수록 마지막 페이지 계산 시간이 길어집니다.`
            : `${page}페이지까지 보여 준 소수 ${fmt(shown)}개를 정확히 ${fmt(state.computed)}개만 계산했습니다. 멈춘 자리에서 이어 계산하고 이미 구한 소수는 캐시에서 꺼내므로 같은 소수를 두 번 계산하지 않습니다.`}
      </Verdict>
    </LiveDemo>
  );
}
