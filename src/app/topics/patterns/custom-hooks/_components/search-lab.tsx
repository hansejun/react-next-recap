"use client";

import { useEffect, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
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

  const typed = values.requests > 0;
  const broken = values.stale > 0;
  return (
    <LiveDemo
      title={variant === "bad" ? "로직을 복붙한 두 검색창" : "useSearch를 쓰는 두 검색창"}
      task={
        <>
          헤더 검색창에 <code>coffee grinder</code>를 빠르게 입력해 보세요. 짧은 검색어의 응답이 더 늦게 옵니다. 입력을 끝낸 뒤
          결과 문구의 검색어가 입력과 같은지 보세요.
        </>
      }
      action={
        <DemoButton
          variant="quiet"
          data-action="reset"
          onClick={() => {
            resetStats(variant);
            setRun((n) => n + 1);
          }}
        >
          초기화
        </DemoButton>
      }
    >
      <div data-lab={variant} className="space-y-4">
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
        <DemoResult className="min-h-[4.5rem]">
          {!typed ? (
            <p>검색창에 입력하면 요청이 몇 번 나갔는지, 입력과 다른 결과가 화면에 남았는지 여기에 알려 줍니다.</p>
          ) : broken ? (
            <p>
              <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>결과가 입력과 다름</span>
              요청 {values.requests}번이 나갔고, 입력과 다른 검색어의 결과가 화면에 {values.stale}번 나타났습니다.
            </p>
          ) : (
            <p>
              <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>결과가 입력과 같음</span>
              지금까지 요청 {values.requests}번, 입력과 다른 검색어의 결과가 나타난 횟수는 0번입니다.
            </p>
          )}
        </DemoResult>
        <dl className="grid grid-cols-3 gap-2">
          <div>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">
              <Term description={METRIC.requests.description}>{METRIC.requests.name}</Term>
            </dt>
            <dd data-stat="requests" className="font-mono text-base font-semibold tabular-nums">
              {values.requests}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">
              <Term description={METRIC.stale.description}>{METRIC.stale.name}</Term>
            </dt>
            <dd
              data-stat="stale"
              className={`font-mono text-base font-semibold tabular-nums ${values.stale > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
            >
              {values.stale}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">
              <Term description={METRIC.finalMatch.description}>{METRIC.finalMatch.name}</Term>
            </dt>
            <dd data-stat="final-match" className="font-mono text-base font-semibold">
              {values.match}
            </dd>
          </div>
        </dl>
      </div>
    </LiveDemo>
  );
}
