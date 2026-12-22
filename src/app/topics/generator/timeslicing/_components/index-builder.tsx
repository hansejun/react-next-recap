"use client";

import { useEffect, useRef, useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { fmt, StatGrid, StatusPill, Verdict } from "../../_components/demo-ui";
import { buildIndex, PRODUCTS, runSliced, runToEnd, search, type SearchIndex } from "./search-index";

export type SlicingVariant = "sync" | "sliced";

const VARIANT_TITLE: Record<SlicingVariant, string> = {
  sync: "한 번에 끝까지: runToEnd(buildIndex(products))",
  sliced: "5ms씩 나눠서: await runSliced(buildIndex(products), 5)",
};

export function IndexBuilder({ variant }: { variant: SlicingVariant }) {
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [building, setBuilding] = useState(false);
  const [indexTime, setIndexTime] = useState<number | null>(null);
  const [inputDelay, setInputDelay] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const maxDelay = useRef(0);
  const maxTask = useRef(0);
  const buildStart = useRef(Number.POSITIVE_INFINITY);
  const [longTask, setLongTask] = useState<number | null>(null);
  // 인덱스를 만드는 동안 입력창에 글자를 쳤는지 (결과 설명용)
  const [typed, setTyped] = useState(false);

  // 인덱스를 만드는 동안 일어난 입력 이벤트의 지연(Event Timing: 키를 누른 순간 ~ 다음 화면 그리기)과 Long Task를 기록한다
  useEffect(() => {
    const events = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.startTime < buildStart.current) continue;
        if (!["keydown", "keypress", "keyup", "beforeinput", "input"].includes(entry.name)) continue;
        maxDelay.current = Math.max(maxDelay.current, entry.duration);
        setInputDelay(Math.round(maxDelay.current));
      }
    });
    const tasks = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.startTime + entry.duration < buildStart.current) continue;
        maxTask.current = Math.max(maxTask.current, entry.duration);
      }
    });
    try {
      events.observe({ type: "event", durationThreshold: 16 } as PerformanceObserverInit);
      tasks.observe({ type: "longtask" });
    } catch {
      // Event Timing·Long Task API를 지원하지 않는 브라우저
    }
    return () => {
      events.disconnect();
      tasks.disconnect();
    };
  }, []);

  const build = async (clickedAt: number) => {
    setIndex(null);
    setIndexTime(null);
    setInputDelay(null);
    setLongTask(null);
    maxDelay.current = 0;
    maxTask.current = 0;
    setTyped(false);
    buildStart.current = clickedAt;
    setBuilding(true);
    // 같은 제너레이터를 어떻게 실행하느냐만 다르다
    const task = buildIndex(PRODUCTS);
    const result = variant === "sync" ? runToEnd(task) : await runSliced(task, 5);
    setIndex(result);
    setIndexTime(Math.round(performance.now() - clickedAt));
    setBuilding(false);
    // Long Task는 작업이 끝난 뒤에 보고되므로 조금 기다렸다가 확정한다
    setTimeout(() => setLongTask(Math.round(maxTask.current)), 100);
  };

  const onInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.currentTarget.value);
    if (building) setTyped(true);
  };

  const state = building ? "running" : indexTime !== null ? "done" : "idle";
  // 입력이 50ms 넘게 밀렸으면 화면이 멈춘 것으로 본다
  const frozen = (inputDelay ?? 0) > 50;
  const tone = indexTime === null ? "neutral" : frozen ? "bad" : "good";

  return (
    <LiveDemo
      title={VARIANT_TITLE[variant]}
      task="'인덱스 만들기'를 누른 직후 입력창에 바로 글자를 쳐 보세요(예: kenya). 글자가 곧바로 나타나는지 보세요."
    >
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton
          variant="primary"
          data-action={`build-${variant}`}
          onClick={(event) => build(event.timeStamp)}
          disabled={building}
        >
          인덱스 만들기 ({fmt(PRODUCTS.length)}개)
        </DemoButton>
        <StatusPill
          state={state}
          labels={["대기", "만드는 중", index ? `완료 · 조각 ${fmt(index.size)}개` : "완료"]}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`query-${variant}`} className="block text-sm text-neutral-700 dark:text-neutral-300">
          입력 테스트: 인덱스를 만드는 동안 여기에 글자를 쳐 보세요
        </label>
        <input
          id={`query-${variant}`}
          data-input={variant}
          value={query}
          onChange={onInput}
          placeholder="인덱스를 만드는 동안 입력해 보세요 (예: 케냐 베리)"
          className="h-10 w-full rounded-md border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground dark:border-neutral-600"
        />
        <p className="min-h-5 text-sm text-neutral-600 dark:text-neutral-400">
          {index ? `"${query}" 검색 결과 ${fmt(search(index, query))}개` : "인덱스가 완성되면 검색 결과가 나옵니다."}
        </p>
      </div>
      <StatGrid
        stats={[
          {
            metric: "inputDelay",
            id: `delay-${variant}`,
            value: inputDelay != null ? `${fmt(inputDelay)}ms` : indexTime != null ? "16ms 미만" : null,
            tone: indexTime === null ? "neutral" : frozen ? "bad" : "good",
          },
          {
            metric: "longTask",
            id: `longtask-${variant}`,
            value: longTask != null ? `${fmt(longTask)}ms` : null,
            tone: longTask === null ? "neutral" : longTask > 50 ? "bad" : "good",
          },
          { metric: "indexTime", id: `time-${variant}`, value: indexTime != null ? `${fmt(indexTime)}ms` : null },
        ]}
      />
      <Verdict tone={tone}>
        {indexTime === null
          ? building
            ? "인덱스를 만드는 중입니다. 지금 입력창에 글자를 쳐 보세요."
            : "버튼을 누르면 결과가 여기에 나옵니다. 입력이 곧바로 나타날수록 좋습니다."
          : frozen
            ? `인덱스를 만드는 ${fmt(indexTime)}ms 동안 화면이 멈췄습니다. 친 글자가 ${fmt(inputDelay ?? 0)}ms 뒤에야 나타났습니다. 한 번에 끝까지 실행하면 브라우저가 입력을 처리할 틈이 없습니다.`
            : typed || inputDelay !== null
              ? variant === "sliced"
                ? `인덱스를 만드는 ${fmt(indexTime)}ms 동안에도 입력이 16ms 안에 나타났습니다. 5ms마다 브라우저에 제어권을 돌려주기 때문입니다. 대신 인덱스 완성은 그만큼 늦어집니다.`
                : `이번에는 입력이 늦지 않았습니다. 하지만 한 번에 끝까지 실행하는 방식은 그동안 입력을 처리할 수 없으므로, 인덱스가 오래 걸리는 기기에서는 화면이 멈춥니다.`
              : `인덱스가 ${fmt(indexTime)}ms 만에 끝났습니다. 만드는 동안 입력하지 않아 지연을 알 수 없습니다. 다시 만들고 바로 글자를 쳐 보세요.`}
      </Verdict>
    </LiveDemo>
  );
}
