"use client";

import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { BadTabs, BadTrigger } from "./tabs-bad";
import { Tabs } from "./tabs-good";
import { METRIC } from "./metrics";

type Variant = "bad" | "good";

interface TabItem {
  id: string;
  label: string;
}

const INITIAL_TABS: TabItem[] = [
  { id: "a", label: "개요" },
  { id: "b", label: "스펙" },
  { id: "c", label: "리뷰" },
];

/** 트리거를 감싸는 일반 컴포넌트. "탭 옆에 배지를 붙이고 싶다"는 흔한 요구를 흉내 낸다. 받은 props를 자식에게 넘기지 않는다. */
function WithBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1">
      {children}
      <span className="rounded-full bg-sky-100 px-1.5 text-[10px] text-sky-800 dark:bg-sky-950 dark:text-sky-200">
        new
      </span>
    </span>
  );
}

function panelContent(tab: TabItem) {
  return (
    <div data-panel={tab.id} className="rounded bg-neutral-50 p-3 dark:bg-neutral-900">
      {tab.label} 탭의 내용
    </div>
  );
}

/** 클릭한 탭과 실제로 보이는 패널이 같은지 센다. 클릭 300ms 뒤 DOM을 읽는다. */
function useScore() {
  const ref = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState({ clicks: 0, correct: 0, panel: "-", last: "" });

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const tab = (event.target as HTMLElement).closest<HTMLElement>("[data-tab]")?.dataset.tab;
    const root = ref.current;
    if (!tab || !root) return;
    setTimeout(() => {
      const shown = root.querySelector<HTMLElement>("[data-panel]")?.dataset.panel ?? "-";
      setScore((prev) => ({
        clicks: prev.clicks + 1,
        correct: prev.correct + (shown === tab ? 1 : 0),
        panel: shown,
        last: tab,
      }));
    }, 300);
  };

  // 클릭 없이 바뀌는 보이는 패널(탭 추가 등)도 읽을 수 있도록 갱신 함수를 따로 준다
  const refresh = () => {
    setTimeout(() => {
      const shown = ref.current?.querySelector<HTMLElement>("[data-panel]")?.dataset.panel ?? "-";
      setScore((prev) => ({ ...prev, panel: shown }));
    }, 300);
  };

  return { ref, score, onClickCapture, refresh };
}

interface Options {
  wrap: boolean;
  fragment: boolean;
}

function BadExample({ tabs, options }: { tabs: TabItem[]; options: Options }) {
  const triggers = tabs.map((tab, index) => {
    const trigger = (
      <BadTrigger key={tab.id} data-tab={tab.id}>
        {tab.label}
      </BadTrigger>
    );
    const isLast = index === tabs.length - 1;
    if (options.fragment && isLast) return <Fragment key={tab.id}>{trigger}</Fragment>;
    return options.wrap ? <WithBadge key={tab.id}>{trigger}</WithBadge> : trigger;
  });

  return <BadTabs panels={tabs.map(panelContent)}>{triggers}</BadTabs>;
}

function GoodExample({ tabs, options }: { tabs: TabItem[]; options: Options }) {
  return (
    <Tabs defaultValue="a">
      <Tabs.List>
        {tabs.map((tab, index) => {
          const trigger = (
            <Tabs.Trigger key={tab.id} value={tab.id} data-tab={tab.id}>
              {tab.label}
            </Tabs.Trigger>
          );
          const isLast = index === tabs.length - 1;
          if (options.fragment && isLast) return <Fragment key={tab.id}>{trigger}</Fragment>;
          return options.wrap ? <WithBadge key={tab.id}>{trigger}</WithBadge> : trigger;
        })}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Panel key={tab.id} value={tab.id}>
          {panelContent(tab)}
        </Tabs.Panel>
      ))}
    </Tabs>
  );
}

const labelOf = (tabs: TabItem[], id: string) => tabs.find((tab) => tab.id === id)?.label ?? "알 수 없는";

/** 마지막으로 누른 탭과 지금 보이는 패널이 같은지 한 문장으로 알린다. 높이는 상태와 무관하게 같다. */
function TabResult({ tabs, score }: { tabs: TabItem[]; score: { clicks: number; panel: string; last: string } }) {
  const ok = score.last === score.panel;
  return (
    <DemoResult className="min-h-[5.25rem]">
      {score.clicks === 0 ? (
        <p>탭을 눌러 보세요. 누른 탭과 아래에 보이는 내용이 같은지 여기에 표시됩니다.</p>
      ) : ok ? (
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>정상</span>
          &quot;{labelOf(tabs, score.last)}&quot; 탭을 눌렀고 &quot;{labelOf(tabs, score.panel)}&quot; 탭의 내용이 보입니다.
        </p>
      ) : (
        <p>
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>불일치</span>
          &quot;{labelOf(tabs, score.last)}&quot; 탭을 눌렀는데{" "}
          {score.panel === "-" ? "보이는 내용이 없습니다" : `"${labelOf(tabs, score.panel)}" 탭의 내용이 보입니다`}.
        </p>
      )}
    </DemoResult>
  );
}

function VariantPanel({
  variant,
  tabs,
  options,
  registerRefresh,
}: {
  variant: Variant;
  tabs: TabItem[];
  options: Options;
  registerRefresh: (variant: Variant, refresh: () => void) => void;
}) {
  const { ref, score, onClickCapture, refresh } = useScore();
  // 부모가 탭을 추가할 때 이 패널의 "보이는 패널" 표시를 갱신할 수 있게 등록한다
  useEffect(() => {
    registerRefresh(variant, refresh);
  });

  return (
    <div
      ref={ref}
      data-variant={variant}
      onClickCapture={onClickCapture}
      className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <p className="text-sm font-semibold">
        {variant === "bad" ? "cloneElement + index 방식" : "Context + value 방식"}
      </p>
      {variant === "bad" ? (
        <BadExample tabs={tabs} options={options} />
      ) : (
        <GoodExample tabs={tabs} options={options} />
      )}
      <TabResult tabs={tabs} score={score} />
      <dl className="grid grid-cols-3 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">클릭</dt>
          <dd data-stat={`${variant}-clicks`} className="font-mono tabular-nums">
            {score.clicks}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.wrapCorrect.description}>올바른 패널</Term>
          </dt>
          <dd
            data-stat={`${variant}-correct`}
            className={`font-mono tabular-nums ${
              score.correct < score.clicks ? "text-rose-600 dark:text-rose-400" : ""
            }`}
          >
            {score.correct}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.selectionKept.description} align="end">보이는 패널</Term>
          </dt>
          <dd data-stat={`${variant}-panel`} className="font-mono tabular-nums">
            {score.panel}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** 모놀리식/cloneElement 방식과 compound 방식에 같은 변형(감싸기, Fragment, 탭 추가)을 가해 비교한다 */
export function TabsDemo({ variants }: { variants: Variant[] }) {
  const [tabs, setTabs] = useState(INITIAL_TABS);
  const [options, setOptions] = useState<Options>({ wrap: false, fragment: false });
  const [resetKey, setResetKey] = useState(0);
  const [added, setAdded] = useState(0);
  const refreshers = useRef<Partial<Record<Variant, () => void>>>({});

  const registerRefresh = (variant: Variant, refresh: () => void) => {
    refreshers.current[variant] = refresh;
  };

  const prepend = () => {
    const next = added + 1;
    setAdded(next);
    setTabs((prev) => [{ id: `n${next}`, label: `새 탭 ${next}` }, ...prev]);
    // 렌더가 끝난 뒤 보이는 패널을 다시 읽는다
    for (const variant of variants) refreshers.current[variant]?.();
  };

  const reset = () => {
    setTabs(INITIAL_TABS);
    setAdded(0);
    setOptions({ wrap: false, fragment: false });
    setResetKey((key) => key + 1);
  };

  const both = variants.length > 1;
  return (
    <LiveDemo
      title={both ? "같은 변형을 두 방식에 가해 보기" : "탭 구조를 바꿔 보기"}
      task={
        both ? (
          <>
            <strong>트리거를 Badge로 감싸기</strong>를 켜고 두 쪽의 탭을 눌러 보세요. 누른 탭과 보이는 내용이 같은지 각 탭
            아래에 표시됩니다.
          </>
        ) : (
          <>
            <strong>트리거를 Badge로 감싸기</strong>를 켠 뒤 탭을 눌러 보세요. 누른 탭과 보이는 내용이 같은지 탭 아래에
            표시됩니다.
          </>
        )
      }
      action={
        <DemoButton variant="quiet" data-action="reset" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton
          variant={options.wrap ? "outline" : "primary"}
          data-action="wrap"
          aria-pressed={options.wrap}
          onClick={() => setOptions((o) => ({ ...o, wrap: !o.wrap }))}
          className={options.wrap ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
        >
          트리거를 Badge로 감싸기 {options.wrap ? "(켬)" : "(끔)"}
        </DemoButton>
        <DemoButton
          data-action="fragment"
          aria-pressed={options.fragment}
          onClick={() => setOptions((o) => ({ ...o, fragment: !o.fragment }))}
          className={options.fragment ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
        >
          마지막 트리거를 Fragment로 묶기 {options.fragment ? "(켬)" : "(끔)"}
        </DemoButton>
        <DemoButton data-action="prepend" onClick={prepend}>
          맨 앞에 탭 추가
        </DemoButton>
      </div>
      <div key={resetKey} className={`grid gap-3 ${both ? "sm:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <VariantPanel
            key={variant}
            variant={variant}
            tabs={tabs}
            options={options}
            registerRefresh={registerRefresh}
          />
        ))}
      </div>
    </LiveDemo>
  );
}
