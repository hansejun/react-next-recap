"use client";

import { useEffect, useState } from "react";
import { Term } from "@/components/term";
import { HeaderSearchBad, SidebarSearchBad } from "./bad-search";
import { HeaderSearchGood, SidebarSearchGood } from "./good-search";
import { resetStats, stats, type Variant } from "./lab-stats";
import { METRIC } from "./metrics";

/** 헤더·사이드바 검색 두 개와 지표 패널. variant에 따라 복붙한 로직 또는 useSearch를 쓴다. */
export function SearchLab({ variant }: { variant: Variant }) {
  const [run, setRun] = useState(0);
  const [values, setValues] = useState({ requests: 0, stale: 0, match: "일치" });

  useEffect(() => {
    const timer = setInterval(() => {
      const s = stats[variant];
      setValues({ requests: s.requests, stale: s.stale, match: s.finalMatch.header === false ? "불일치" : "일치" });
    }, 200);
    return () => clearInterval(timer);
  }, [variant]);

  return (
    <div className="space-y-3" data-lab={variant}>
      <div key={run} className="grid gap-3 sm:grid-cols-2">
        {variant === "bad" ? (
          <>
            <HeaderSearchBad />
            <SidebarSearchBad />
          </>
        ) : (
          <>
            <HeaderSearchGood />
            <SidebarSearchGood />
          </>
        )}
      </div>
      <dl className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.requests.description}>{METRIC.requests.name}</Term>
          </dt>
          <dd data-stat="requests" className="font-mono tabular-nums">
            {values.requests}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.stale.description}>{METRIC.stale.name}</Term>
          </dt>
          <dd
            data-stat="stale"
            className={`font-mono tabular-nums ${values.stale > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {values.stale}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.finalMatch.description}>{METRIC.finalMatch.name}</Term>
          </dt>
          <dd data-stat="final-match" className="font-mono">
            {values.match}
          </dd>
        </div>
      </dl>
      <button
        type="button"
        data-action="reset"
        onClick={() => {
          resetStats(variant);
          setRun((n) => n + 1);
        }}
        className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        초기화
      </button>
      <p className="text-xs text-neutral-500">
        헤더 검색창에 <code>coffee grinder</code>를 빠르게 입력해 보자. 짧은 검색어의 응답이 더 늦게 온다.
      </p>
    </div>
  );
}
