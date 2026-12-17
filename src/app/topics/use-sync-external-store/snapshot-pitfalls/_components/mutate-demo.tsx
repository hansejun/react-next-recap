"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { BAD_TEXT, GOOD_TEXT, NUM, PairCard, usePolled } from "./pair-card";
import { createListStore } from "./stores";

const badStore = createListStore(true);
const goodStore = createListStore(false);

// 화면에 마지막으로 반영된 항목 수. 판정 표시가 읽는다(effect에서만 기록).
const shownCount = { bad: 0, good: 0 };

function List({ variant }: { variant: "bad" | "good" }) {
  const store = variant === "bad" ? badStore : goodStore;
  // 서버 프리렌더에도 쓰이므로 getServerSnapshot을 함께 준다
  const items = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  useEffect(() => {
    shownCount[variant] = items.length;
  });
  return (
    <div className="space-y-1">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        화면에 반영된 항목 수{" "}
        <span data-stat={`shown-${variant}`} className="font-mono text-lg font-semibold text-foreground tabular-nums">
          {items.length}
        </span>
      </p>
      <p className="min-h-6 font-mono text-sm">{items.join(", ")}</p>
    </div>
  );
}

const read = (variant: "bad" | "good") => () => ({
  stored: (variant === "bad" ? badStore : goodStore).getLength(),
  shown: shownCount[variant],
});

function useBoth(variant: "bad" | "good") {
  const r = usePolled(variant === "bad" ? readBad : readGood);
  return r;
}
const readBad = read("bad");
const readGood = read("good");

function verdictOf(s: { stored: number; shown: number }): { tone: DemoTone; verdict: string } {
  if (s.stored === 0) return { tone: "neutral", verdict: "추가 전" };
  if (s.shown < s.stored) return { tone: "bad", verdict: `화면이 따라가지 못함 (스토어 ${s.stored}개, 화면 ${s.shown}개)` };
  return { tone: "good", verdict: "화면이 스토어와 같음" };
}

/** 스토어 항목 수를 폴링하는 카드. 목록(List)은 children으로 받아 다시 렌더하지 않는다. */
function Column({ variant }: { variant: "bad" | "good" }) {
  const store = variant === "bad" ? badStore : goodStore;
  return (
    <Card variant={variant}>
      <div>
        <DemoButton variant={variant === "bad" ? "primary" : "outline"} data-action={`add-${variant}`} onClick={() => store.add()}>
          추가
        </DemoButton>
      </div>
      <List variant={variant} />
    </Card>
  );
}

function Card({ variant, children }: { variant: "bad" | "good"; children: ReactNode }) {
  const s = useBoth(variant);
  const { tone, verdict } = verdictOf(s);
  return (
    <PairCard title={variant === "bad" ? "push 후 알림 (같은 참조)" : "새 배열로 교체"} tone={tone} verdict={verdict}>
      {children}
      <p className="mt-auto text-sm text-neutral-600 dark:text-neutral-400">
        스토어 안의 항목 수{" "}
        <span data-stat={`store-${variant}`} className="font-mono text-lg font-semibold text-foreground tabular-nums">
          {s.stored}
        </span>
      </p>
    </PairCard>
  );
}

function Result() {
  const bad = useBoth("bad");
  const good = useBoth("good");
  const lag = (s: { stored: number; shown: number }) => s.stored - s.shown;
  return (
    <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
      {bad.stored === 0 && good.stored === 0 ? (
        <span className="text-neutral-600 dark:text-neutral-400">
          위의 &quot;추가&quot;를 눌러 보세요. 스토어에 쌓인 항목이 화면에 보이는지 비교해 줍니다.
        </span>
      ) : (
        <>
          <span className="whitespace-nowrap">
            push 방식은 화면이 스토어보다
            <span className={`${NUM} ${lag(bad) > 0 ? BAD_TEXT : GOOD_TEXT}`}>{lag(bad)}</span>개 뒤처졌습니다
          </span>
          {" · "}
          <span className="whitespace-nowrap">
            새 배열 방식은
            <span className={`${NUM} ${lag(good) > 0 ? BAD_TEXT : GOOD_TEXT}`}>{lag(good)}</span>개 뒤처졌습니다
          </span>
        </>
      )}
    </DemoResult>
  );
}

export function MutateDemo() {
  return (
    <LiveDemo
      title="스토어를 직접 변경하면"
      task="두 카드의 '추가'를 눌러 보세요. 스토어에는 항목이 쌓이는데 화면이 따라가는지 보세요."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Column variant="bad" />
        <Column variant="good" />
      </div>
      <Result />
    </LiveDemo>
  );
}
