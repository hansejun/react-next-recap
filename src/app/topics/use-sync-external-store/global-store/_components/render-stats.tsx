"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, type DemoTone } from "@/components/live-demo";
import type { Variant } from "./metrics";

export type { Variant };
export const WIDGETS = ["counter", "name", "theme", "notices"] as const;
export type WidgetId = (typeof WIDGETS)[number];

type Counts = Record<WidgetId, number>;

// 한 변형(Context / 스토어)의 측정값.
// commits: 위젯의 렌더가 화면에 반영된 횟수, changes: 그중 위젯이 보여주는 값이 달라진 횟수.
// base: 가장 최근 조작 직전의 값. 조작 전후의 차이로 결과를 계산하므로 개발(Strict Mode)과 프로덕션에서 같게 보인다.
interface View {
  commits: Counts;
  changes: Counts;
  base: { commits: Counts; changes: Counts } | null;
  label: string;
}

const zero = (): Counts => ({ counter: 0, name: 0, theme: 0, notices: 0 });
const emptyView = (): View => ({ commits: zero(), changes: zero(), base: null, label: "" });

// 측정 대상은 effect에서만 값을 올린다. 표시 컴포넌트는 이 값을 읽기만 하므로 위젯을 다시 렌더시키지 않는다.
const views: Record<Variant, View> = { context: emptyView(), store: emptyView() };
const listeners: Record<Variant, Set<() => void>> = { context: new Set(), store: new Set() };

function setView(variant: Variant, next: View) {
  views[variant] = next;
  listeners[variant].forEach((listener) => listener());
}

const subscribers: Record<Variant, (listener: () => void) => () => void> = {
  context: (listener) => subscribeTo("context", listener),
  store: (listener) => subscribeTo("store", listener),
};

function subscribeTo(variant: Variant, listener: () => void) {
  listeners[variant].add(listener);
  return () => {
    listeners[variant].delete(listener);
  };
}

function useView(variant: Variant) {
  return useSyncExternalStore(
    subscribers[variant],
    () => views[variant],
    () => views[variant],
  );
}

/** 위젯이 화면에 반영될 때마다(렌더가 커밋될 때마다) 횟수를 센다. value는 위젯이 보여주는 값이다. */
export function useRenderCount(variant: Variant, widget: WidgetId, value: string) {
  const prev = useRef<string | null>(null);
  useEffect(() => {
    const changed = prev.current !== null && prev.current !== value;
    prev.current = value;
    const v = views[variant];
    setView(variant, {
      ...v,
      commits: { ...v.commits, [widget]: v.commits[widget] + 1 },
      changes: changed ? { ...v.changes, [widget]: v.changes[widget] + 1 } : v.changes,
    });
  });
}

/** 상태를 바꾸기 직전에 부른다. 이 시점의 횟수를 기준으로 "방금 조작의 결과"를 계산한다. */
export function markAction(variant: Variant, label: string) {
  const v = views[variant];
  setView(variant, { ...v, base: { commits: v.commits, changes: v.changes }, label });
}

export function resetRenders(variant: Variant) {
  setView(variant, emptyView());
}

function summarize(v: View) {
  if (!v.base) return null;
  const { base } = v;
  const rendered = WIDGETS.filter((w) => v.commits[w] > base.commits[w]);
  const changed = WIDGETS.filter((w) => v.changes[w] > base.changes[w]);
  return { rendered, changed };
}

// 렌더 횟수 데모의 상태. 색 의미는 공용 DEMO_TONE을 쓰고, 글은 여기서만 정한다.
type RenderState = "idle" | "changed" | "wasted" | "none";

const STATE_VIEW: Record<RenderState, { tone: DemoTone; label: string }> = {
  idle: { tone: "neutral", label: "조작 전" },
  changed: { tone: "good", label: "값이 바뀌어 렌더" },
  wasted: { tone: "bad", label: "값은 그대로인데 렌더" },
  none: { tone: "neutral", label: "렌더 안 됨" },
};

function stateOf(v: View, widget: WidgetId): (typeof STATE_VIEW)[RenderState] {
  const s = summarize(v);
  if (!s) return STATE_VIEW.idle;
  if (!s.rendered.includes(widget)) return STATE_VIEW.none;
  return s.changed.includes(widget) ? STATE_VIEW.changed : STATE_VIEW.wasted;
}

/** 위젯 카드의 바깥 상자. 조작 뒤 렌더 여부에 따라 테두리와 배경이 바뀐다. 위젯 자신은 다시 렌더되지 않는다. */
export function WidgetCard({ variant, widget, children }: { variant: Variant; widget: WidgetId; children: ReactNode }) {
  const { tone } = stateOf(useView(variant), widget);
  return (
    <div className={`flex flex-col rounded-lg border p-3 motion-safe:transition-colors ${DEMO_TONE[tone].card}`}>
      {children}
    </div>
  );
}

/** 카드 아래쪽의 렌더 횟수와 상태 표시. 높이는 상태가 바뀌어도 같다. */
export function RenderBadge({ variant, widget }: { variant: Variant; widget: WidgetId }) {
  const view = useView(variant);
  const { tone, label } = stateOf(view, widget);
  return (
    <div className="mt-auto space-y-2 pt-3">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        렌더{" "}
        <span className="font-mono text-lg font-semibold text-foreground tabular-nums" data-stat={`${widget}-${variant}`}>
          {view.commits[widget]}
        </span>
        회
      </p>
      <p className={`flex min-h-10 items-center rounded px-2 py-1 text-xs leading-4 font-medium ${DEMO_TONE[tone].pill}`}>
        {label}
      </p>
    </div>
  );
}

/** 방금 조작의 결과 한 줄 */
export function RenderResult({ variant }: { variant: Variant }) {
  const view = useView(variant);
  const s = summarize(view);
  if (!s) {
    return (
      <DemoResult className="min-h-28 md:min-h-[4.5rem]">
        <span className="text-neutral-600 dark:text-neutral-400">
          위의 +1 버튼을 눌러 보세요. 어떤 위젯이 다시 렌더됐는지 여기에 한 줄로 나옵니다.
        </span>
        <span hidden data-stat={`lastWidgets-${variant}`}>
          0
        </span>
      </DemoResult>
    );
  }
  const wasted = s.rendered.length - s.changed.length;
  const num = "mx-0.5 font-mono text-xl font-semibold tabular-nums";
  return (
    <DemoResult className="min-h-28 md:min-h-[4.5rem]">
      <span className="font-semibold">{view.label}.</span>{" "}
      <span className="whitespace-nowrap">
        바뀐 값<span className={num}>{s.changed.length}</span>개
      </span>
      {" · "}
      <span className="whitespace-nowrap">
        다시 렌더된 위젯
        <span className={num} data-stat={`lastWidgets-${variant}`}>
          {s.rendered.length}
        </span>
        개
      </span>{" "}
      <span className="whitespace-nowrap">
        (불필요한 렌더
        <span className={`${num} ${wasted > 0 ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
          {wasted}
        </span>
        개)
      </span>
    </DemoResult>
  );
}

/** 누적 렌더 횟수 (모든 위젯의 합) */
export function RenderTotal({ variant }: { variant: Variant }) {
  const view = useView(variant);
  const total = WIDGETS.reduce((sum, w) => sum + view.commits[w], 0);
  return (
    <span className="text-xs text-neutral-600 dark:text-neutral-400">
      누적 렌더{" "}
      <span className="font-mono text-sm font-semibold text-foreground tabular-nums" data-stat={`total-${variant}`}>
        {total}
      </span>
      회
    </span>
  );
}

export function ResetButton({ variant }: { variant: Variant }) {
  return (
    <DemoButton
      variant="quiet"
      data-action={`reset-${variant}`}
      aria-label="렌더 횟수와 결과 초기화"
      onClick={() => resetRenders(variant)}
    >
      초기화
    </DemoButton>
  );
}
