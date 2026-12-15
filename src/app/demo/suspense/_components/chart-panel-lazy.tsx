"use client";

import { lazy, Suspense, useEffect, useState, useTransition } from "react";
import { mark } from "./marks";
import { ChartSkeleton, chartButtonClass } from "./orders-view";

// 같은 import()를 다시 호출하면 이미 받은 모듈을 돌려준다. 미리 받기와 lazy가 같은 함수를 공유한다.
const loadChart = () => import("./sales-chart");
// lazy: 처음 렌더될 때 loadChart()를 호출하고, 모듈이 도착할 때까지 가장 가까운 Suspense에 fallback을 맡긴다
const SalesChart = lazy(loadChart);

/**
 * @param preload true면 버튼에 마우스를 올리는 순간 차트 코드를 미리 받는다.
 * @param transition true면 여는 동작을 트랜지션으로 처리한다. 생략하면 preload와 같다.
 */
export function ChartPanelLazy({ preload, transition = preload }: { preload: boolean; transition?: boolean }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  useEffect(() => mark("interactive"), []);

  const handleOpen = () => {
    mark("chartClick");
    if (transition) {
      // 트랜지션: suspend해도 바로 fallback을 보이지 않고 그 자리에서 잠깐 기다린다
      startTransition(() => setOpen(true));
    } else {
      setOpen(true);
    }
  };

  return (
    <section className="space-y-2 rounded-md border border-neutral-200 p-3">
      <button
        type="button"
        data-action="open-chart"
        // 누르기 직전(hover·focus)에 받기 시작하면 클릭 후 기다리는 시간이 줄어든다
        onPointerEnter={preload ? loadChart : undefined}
        onFocus={preload ? loadChart : undefined}
        onClick={handleOpen}
        disabled={isPending}
        className={chartButtonClass}
      >
        {isPending ? "여는 중..." : "매출 차트 열기"}
      </button>
      {open && (
        <Suspense fallback={<ChartSkeleton />}>
          <SalesChart />
        </Suspense>
      )}
    </section>
  );
}
