"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass, DemoCard, fmt, StatGrid } from "../../_components/demo-ui";
import { buildIndex, PRODUCTS, runSliced, runToEnd, search, type SearchIndex } from "./search-index";

export type SlicingVariant = "sync" | "sliced";

const VARIANT_LABEL: Record<SlicingVariant, string> = {
  sync: "runToEnd(buildIndex(products))",
  sliced: "await runSliced(buildIndex(products), 5)",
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

  // 색인을 만드는 동안 일어난 입력 이벤트의 지연(Event Timing: 키를 누른 순간 ~ 다음 화면 그리기)과 Long Task를 기록한다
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

  const onInput = (event: React.ChangeEvent<HTMLInputElement>) => setQuery(event.currentTarget.value);

  return (
    <DemoCard label={VARIANT_LABEL[variant]}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-action={`build-${variant}`}
          onClick={(event) => build(event.timeStamp)}
          disabled={building}
          className={buttonClass}
        >
          색인 만들기 ({fmt(PRODUCTS.length)}개)
        </button>
        <span className="text-xs text-neutral-500">
          {building ? "만드는 중..." : index ? `색인 완료 · 조각 ${fmt(index.size)}개` : "대기"}
        </span>
      </div>
      <input
        data-input={variant}
        value={query}
        onChange={onInput}
        placeholder="색인을 만드는 동안 입력해 보세요 (예: 케냐 베리)"
        className="w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <p className="text-xs text-neutral-500">
        {index ? `"${query}" 검색 결과 ${fmt(search(index, query))}개` : "색인이 완성되면 검색 결과가 나온다."}
      </p>
      <StatGrid
        stats={[
          {
            metric: "inputDelay",
            id: `delay-${variant}`,
            value: inputDelay != null ? `${fmt(inputDelay)}ms` : indexTime != null ? "16ms 미만" : null,
            warn: (inputDelay ?? 0) > 200,
          },
          { metric: "longTask", id: `longtask-${variant}`, value: longTask != null ? `${fmt(longTask)}ms` : null },
          { metric: "indexTime", id: `time-${variant}`, value: indexTime != null ? `${fmt(indexTime)}ms` : null },
        ]}
      />
    </DemoCard>
  );
}
