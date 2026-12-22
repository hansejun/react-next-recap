"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import {
  getState,
  resetTrace,
  runAction,
  traceStore,
  useTracedStore,
  type Entry,
  type Kind,
  type Who,
} from "./flow-trace";

function useTrace() {
  return useSyncExternalStore(traceStore.subscribe, traceStore.getSnapshot, traceStore.getServerSnapshot);
}

// 측정 대상. A는 count만, B는 step만 구독한다. 표시용 코드는 이 컴포넌트 밖에 있어 이 둘을 다시 렌더시키지 않는다.
function Counter() {
  const count = useTracedStore("A", (s) => s.count);
  return (
    <p className="font-mono text-sm">
      count = <span className="text-lg font-semibold tabular-nums">{count}</span>
    </p>
  );
}

function Step() {
  const step = useTracedStore("B", (s) => s.step);
  return (
    <p className="font-mono text-sm">
      step = <span className="text-lg font-semibold tabular-nums">{step}</span>
    </p>
  );
}

/** 카드 바깥 상자와 렌더 횟수. 이번 클릭에서 다시 렌더됐는지에 따라 모양이 바뀐다. */
function TraceCard({ who, selector, children }: { who: Who; selector: string; children: ReactNode }) {
  const trace = useTrace();
  const rendered = trace.label !== null && trace.clickCommits[who] > 0;
  const tone = rendered ? "good" : "neutral";
  const status = trace.label === null ? "조작 전" : rendered ? "이번 클릭에 다시 렌더됨" : "이번 클릭에 렌더 안 됨";
  return (
    <div className={`flex flex-col rounded-lg border p-3 motion-safe:transition-colors ${DEMO_TONE[tone].card}`}>
      <p className="text-sm font-semibold">
        컴포넌트 {who} <span className="font-mono text-xs font-normal text-neutral-600 dark:text-neutral-400">{selector}</span>
      </p>
      <div className="mt-2">{children}</div>
      <div className="mt-auto space-y-2 pt-3">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          누적 렌더{" "}
          <span className="font-mono text-lg font-semibold text-foreground tabular-nums" data-stat={`render-${who}`}>
            {trace.commits[who]}
          </span>
          회 · 이번 클릭{" "}
          <span className="font-mono text-lg font-semibold text-foreground tabular-nums" data-stat={`click-${who}`}>
            {trace.clickCommits[who]}
          </span>
          회
        </p>
        <p className={`flex min-h-8 items-center rounded px-2 py-1 text-xs leading-4 font-medium ${DEMO_TONE[tone].pill}`}>
          {status}
        </p>
      </div>
    </div>
  );
}

const KIND_LABEL: Record<Kind, string> = {
  store: "스토어",
  compare: "React 비교",
  render: "렌더",
  commit: "커밋",
};

function EntryRow({ entry, index }: { entry: Entry; index: number }) {
  const pill =
    entry.verdict === "changed" ? DEMO_TONE.good.pill : DEMO_TONE.neutral.pill;
  return (
    <li className="flex items-start gap-3 py-1.5">
      <span className="w-5 shrink-0 text-right font-mono text-xs leading-6 text-neutral-500 tabular-nums">{index + 1}</span>
      <span className={`mt-0.5 w-20 shrink-0 rounded px-1.5 py-0.5 text-center text-xs leading-4 font-medium ${pill}`}>
        {KIND_LABEL[entry.kind]}
      </span>
      <span className="min-w-0 flex-1 text-sm leading-6">{entry.text}</span>
    </li>
  );
}

function Timeline() {
  const trace = useTrace();
  return (
    <div className="h-80 overflow-y-auto rounded-md border border-neutral-200 px-3 py-2 dark:border-neutral-800">
      {trace.entries.length === 0 ? (
        <p className="py-1.5 text-sm text-neutral-600 dark:text-neutral-400">
          위의 &quot;count +1&quot; 버튼을 누르면, 실제로 일어난 호출이 순서대로 여기에 쌓입니다.
        </p>
      ) : (
        <ol className="divide-y divide-neutral-100 dark:divide-neutral-800" data-stat="log-count" data-count={trace.entries.length}>
          {trace.entries.map((entry, i) => (
            <EntryRow key={entry.id} entry={entry} index={i} />
          ))}
        </ol>
      )}
    </div>
  );
}

function Summary() {
  const { label, pending, clickCommits } = useTrace();
  const { A, B } = clickCommits;
  let text: ReactNode;
  if (label === null) {
    text = <span className="text-neutral-600 dark:text-neutral-400">버튼을 누르면 어느 컴포넌트가 다시 렌더됐는지 한 문장으로 알려 줍니다.</span>;
  } else if (pending) {
    text = <span className="text-neutral-600 dark:text-neutral-400">{label}: 렌더가 끝나기를 기다리는 중…</span>;
  } else if (A > 0 && B > 0) {
    text = <>{label}: A와 B가 모두 다시 렌더됐습니다 (A {A}번, B {B}번).</>;
  } else if (A > 0) {
    text = <>{label}: A만 {A}번 다시 렌더됐습니다. B는 값이 같아 비교에서 멈췄습니다.</>;
  } else if (B > 0) {
    text = <>{label}: B만 {B}번 다시 렌더됐습니다. A는 값이 같아 비교에서 멈췄습니다.</>;
  } else {
    text = <>{label}: 리스너는 호출됐지만 두 컴포넌트 모두 값이 같아 비교에서 멈췄습니다. 렌더는 한 번도 없었습니다.</>;
  }
  return <DemoResult className="min-h-20 sm:min-h-[4.5rem]">{text}</DemoResult>;
}

export function FlowTraceDemo() {
  // 마운트 때 쌓인 기록(개발 모드의 이중 실행 포함)을 지우고 0에서 시작한다.
  useEffect(() => {
    resetTrace();
  }, []);

  return (
    <LiveDemo
      title="호출 기록 따라가기"
      task={
        <>
          &quot;count +1&quot;을 누르고, 스토어에서 React를 거쳐 화면까지 어떤 호출이 어떤 순서로 일어나는지 아래 기록에서
          확인하세요.
        </>
      }
      action={
        <DemoButton variant="quiet" data-action="reset" aria-label="기록과 렌더 횟수 초기화" onClick={resetTrace}>
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap gap-2">
        <DemoButton
          variant="primary"
          data-action="count-up"
          onClick={() =>
            runAction("count +1", (set) => {
              const next = getState().count + 1;
              set({ count: next }, `{ count: ${next} }`);
            })
          }
        >
          count +1
        </DemoButton>
        <DemoButton
          data-action="step-change"
          onClick={() =>
            runAction("step 바꾸기", (set) => {
              const next = (getState().step % 3) + 1;
              set({ step: next }, `{ step: ${next} }`);
            })
          }
        >
          step 바꾸기
        </DemoButton>
        <DemoButton
          data-action="same-value"
          onClick={() =>
            runAction("같은 값으로 set", (set) => {
              const now = getState().count;
              set({ count: now }, `{ count: ${now} }`);
            })
          }
        >
          같은 값으로 set
        </DemoButton>
        <DemoButton
          data-action="double-set"
          onClick={() =>
            runAction("한 클릭에 setState 두 번", (set) => {
              const first = getState().count + 1;
              set({ count: first }, `{ count: ${first} }`);
              set({ count: first + 1 }, `{ count: ${first + 1} }`);
            })
          }
        >
          한 클릭에 setState 두 번
        </DemoButton>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TraceCard who="A" selector="useStore(store, s => s.count)">
          <Counter />
        </TraceCard>
        <TraceCard who="B" selector="useStore(store, s => s.step)">
          <Step />
        </TraceCard>
      </div>

      <Summary />
      <Timeline />
    </LiveDemo>
  );
}
