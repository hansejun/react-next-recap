"use client";

import { useEffect, useState } from "react";
import { METRIC, type Variant } from "./metrics";

export type { Variant };
export const WIDGETS = ["counter", "name", "theme", "notices"] as const;
export type Widget = (typeof WIDGETS)[number];

const WIDGET_LABEL: Record<Widget, string> = {
  counter: "카운터",
  name: "사용자 이름",
  theme: "테마",
  notices: "알림",
};

// 위젯별 커밋된 렌더 횟수. 측정 대상은 effect에서만 값을 올리고, Stats는 읽기만 한다.
const renders: Record<Variant, Record<Widget, number>> = {
  context: { counter: 0, name: 0, theme: 0, notices: 0 },
  store: { counter: 0, name: 0, theme: 0, notices: 0 },
};

/** 위젯이 화면에 반영될 때마다(렌더가 커밋될 때마다) 횟수를 센다. */
export function useRenderCount(variant: Variant, widget: Widget) {
  useEffect(() => {
    renders[variant][widget] += 1;
  });
}

function snapshot(variant: Variant) {
  return { ...renders[variant] };
}

/**
 * 렌더 지표 패널. 측정 대상과 형제 컴포넌트로 두어, 이 패널의 폴링 state가
 * 위젯의 렌더 횟수를 부풀리지 않게 한다.
 */
export function RenderStats({ variant }: { variant: Variant }) {
  const [counts, setCounts] = useState(() => snapshot(variant));
  const [lastWidgets, setLastWidgets] = useState(0);

  useEffect(() => {
    let prev = snapshot(variant);
    const id = setInterval(() => {
      const next = snapshot(variant);
      const changed = WIDGETS.filter((w) => next[w] > prev[w]).length;
      if (changed > 0) setLastWidgets(changed);
      prev = next;
      setCounts(next);
    }, 150);
    return () => clearInterval(id);
  }, [variant]);

  const total = WIDGETS.reduce((sum, w) => sum + counts[w], 0);

  return (
    <div className="rounded border border-neutral-200 p-3 text-xs dark:border-neutral-800">
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
        {WIDGETS.map((w) => (
          <div key={w} className="flex justify-between">
            <span className="text-neutral-500">{WIDGET_LABEL[w]}</span>
            <span className="font-mono tabular-nums" data-stat={`${w}-${variant}`}>
              {counts[w]}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <span>
          <span className="text-neutral-500">{METRIC.totalRenders.name} </span>
          <span className="font-mono font-semibold tabular-nums" data-stat={`total-${variant}`}>
            {total}
          </span>
        </span>
        <span>
          <span className="text-neutral-500">{METRIC.widgetsPerChange.name} </span>
          <span className="font-mono font-semibold tabular-nums" data-stat={`lastWidgets-${variant}`}>
            {lastWidgets}
          </span>
        </span>
        <button
          type="button"
          data-action={`reset-${variant}`}
          onClick={() => {
            for (const w of WIDGETS) renders[variant][w] = 0;
            setLastWidgets(0);
            setCounts(snapshot(variant));
          }}
          className="ml-auto rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          횟수 초기화
        </button>
      </div>
    </div>
  );
}
