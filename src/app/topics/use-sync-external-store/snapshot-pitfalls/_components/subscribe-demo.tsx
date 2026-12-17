"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { BAD_TEXT, GOOD_TEXT, NUM, PairCard, usePolled } from "./pair-card";
import { counters, createTickStore } from "./stores";

const badStore = createTickStore();
const goodStore = createTickStore();

// 버튼을 누른 횟수와, 처음 눌렀을 때의 subscribe 호출 수(기준값). 이벤트 핸들러에서만 바꾸고 판정 표시가 읽는다.
// 개발 모드 Strict Mode에서는 마운트만으로 호출 수가 늘어나므로, 기준값 뒤에 더 불린 횟수로 판정한다.
const pressed = { bad: 0, good: 0 };
const baseline = { bad: 0, good: 0 };

function press(variant: "bad" | "good") {
  if (pressed[variant] === 0) baseline[variant] = counters.subscribes[variant];
  pressed[variant] += 1;
}

// 컴포넌트 밖에 선언: 렌더가 반복돼도 같은 함수
function subscribeGood(listener: () => void) {
  counters.subscribes.good += 1;
  return goodStore.subscribe(listener);
}

function BadChild() {
  // 렌더마다 새 함수 → subscribe가 effect 의존성이라 매 렌더 재구독
  const subscribe = (listener: () => void) => {
    counters.subscribes.bad += 1;
    return badStore.subscribe(listener);
  };
  const value = useSyncExternalStore(subscribe, badStore.getSnapshot, badStore.getSnapshot);
  return <p className="font-mono text-sm">store 값 = {value}</p>;
}

function GoodChild() {
  const value = useSyncExternalStore(subscribeGood, goodStore.getSnapshot, goodStore.getSnapshot);
  return <p className="font-mono text-sm">store 값 = {value}</p>;
}

interface Reading {
  subs: number;
  pressed: number;
  extra: number;
}

const read = (variant: "bad" | "good") => (): Reading => ({
  subs: counters.subscribes[variant],
  pressed: pressed[variant],
  extra: pressed[variant] === 0 ? 0 : counters.subscribes[variant] - baseline[variant],
});
const readBad = read("bad");
const readGood = read("good");

function useReading(variant: "bad" | "good") {
  return usePolled(variant === "bad" ? readBad : readGood);
}

function verdictOf(r: { pressed: number; extra: number }): { tone: DemoTone; verdict: string } {
  if (r.pressed === 0) return { tone: "neutral", verdict: "버튼을 누르기 전" };
  if (r.extra > 0) return { tone: "bad", verdict: `렌더할 때마다 구독을 다시 함 (${r.extra}회 더)` };
  return { tone: "good", verdict: "구독은 처음 한 번뿐" };
}

function Card({ variant, children }: { variant: "bad" | "good"; children: ReactNode }) {
  const r = useReading(variant);
  const { tone, verdict } = verdictOf(r);
  return (
    <PairCard title={variant === "bad" ? "인라인 subscribe" : "컴포넌트 밖 subscribe"} tone={tone} verdict={verdict}>
      {children}
      <p className="mt-auto text-sm text-neutral-600 dark:text-neutral-400">
        subscribe 호출{" "}
        <span data-stat={`subs-${variant}`} className="font-mono text-lg font-semibold text-foreground tabular-nums">
          {r.subs}
        </span>
        회
      </p>
    </PairCard>
  );
}

function Column({ variant }: { variant: "bad" | "good" }) {
  // 부모가 자주 다시 렌더되는 상황을 흉내 낸다 (자식은 memo 없음)
  const [parentRenders, setParentRenders] = useState(0);
  const store = variant === "bad" ? badStore : goodStore;
  return (
    <Card variant={variant}>
      {variant === "bad" ? <BadChild /> : <GoodChild />}
      <div className="flex flex-wrap gap-2">
        <DemoButton
          variant={variant === "bad" ? "primary" : "outline"}
          data-action={`rerender-${variant}`}
          onClick={() => {
            press(variant);
            setParentRenders((n) => n + 1);
          }}
        >
          부모 리렌더 ({parentRenders})
        </DemoButton>
        <DemoButton
          onClick={() => {
            press(variant);
            store.bump();
          }}
        >
          store +1
        </DemoButton>
      </div>
    </Card>
  );
}

function Result() {
  const bad = useReading("bad");
  const good = useReading("good");
  return (
    <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
      {bad.pressed === 0 && good.pressed === 0 ? (
        <span className="text-neutral-600 dark:text-neutral-400">
          위의 &quot;부모 리렌더&quot;를 눌러 보세요. 렌더할 때마다 구독을 다시 하는지 비교해 줍니다.
        </span>
      ) : (
        <>
          <span className="whitespace-nowrap">
            인라인 방식은 구독을 처음보다
            <span className={`${NUM} ${bad.extra > 0 ? BAD_TEXT : GOOD_TEXT}`}>{bad.extra}</span>회 더 했습니다
          </span>
          {" · "}
          <span className="whitespace-nowrap">
            밖에 선언한 방식은
            <span className={`${NUM} ${good.extra > 0 ? BAD_TEXT : GOOD_TEXT}`}>{good.extra}</span>회 더 했습니다
          </span>
        </>
      )}
    </DemoResult>
  );
}

export function SubscribeDemo() {
  return (
    <LiveDemo
      title="subscribe 함수를 렌더 안에서 만들면"
      task="두 카드의 '부모 리렌더'를 여러 번 눌러 보세요. 값은 그대로인데 구독을 다시 하는 쪽이 있습니다."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Column variant="bad" />
        <Column variant="good" />
      </div>
      <Result />
    </LiveDemo>
  );
}
