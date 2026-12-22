"use client";

import { useEffect, useRef, useState } from "react";
import { LANE_BAR, LANES, type FlowScenario, type Lane } from "./flow-types";

const STEP_MS = 1800;
/** 되돌아가는 단계에서 이만큼 반복한 뒤, 다음 단계가 있으면 빠져나간다 */
const ROUNDS_BEFORE_EXIT = 2;

const CURRENT: Record<Lane, string> = {
  loop: "border-sky-500 bg-sky-100 dark:bg-sky-950",
  react: "border-amber-500 bg-amber-100 dark:bg-amber-950",
  browser: "border-emerald-500 bg-emerald-100 dark:bg-emerald-950",
};

const controlClass =
  "rounded border border-neutral-300 px-2.5 py-1 text-xs hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-700 dark:hover:bg-neutral-900";

/** 이벤트 루프 → React → 브라우저 흐름을 한 단계씩 넘겨 보는 도식 */
export function FlowPlayer({ scenarios, caption }: { scenarios: FlowScenario[]; caption?: string }) {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [position, setPosition] = useState({ index: 0, round: 0 });
  const [playing, setPlaying] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const { steps } = scenarios.find((scenario) => scenario.id === scenarioId)!;
  const step = steps[position.index];
  const isLast = position.index === steps.length - 1 && !step.backTo;

  const next = () => {
    const exits = position.round >= ROUNDS_BEFORE_EXIT && position.index < steps.length - 1;
    if (step.backTo && !exits) setPosition({ index: step.backTo - 1, round: position.round + 1 });
    else if (!isLast) setPosition({ index: position.index + 1, round: position.round });
  };
  const goTo = (index: number) => {
    setPlaying(false);
    setPosition({ index, round: 0 });
  };

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (isLast) setPlaying(false);
      else next();
    }, STEP_MS);
    return () => clearTimeout(timer);
  });

  // 좁은 화면에서 현재 단계가 가려지면 도식만 옆으로 옮긴다 (페이지는 움직이지 않는다)
  useEffect(() => {
    const track = trackRef.current;
    const current = track?.querySelector('[aria-current="step"]');
    if (!track || !current) return;
    const trackRect = track.getBoundingClientRect();
    const rect = current.getBoundingClientRect();
    if (rect.left < trackRect.left || rect.right > trackRect.right) {
      track.scrollLeft += rect.left - trackRect.left - (trackRect.width - rect.width) / 2;
    }
  }, [position, scenarioId]);

  // 이어지는 같은 묶음(태스크, 프레임)을 하나의 머리글로 합친다
  const groups: { name: string; span: number }[] = [];
  for (const { group } of steps) {
    const last = groups.at(-1);
    if (last?.name === group) last.span += 1;
    else groups.push({ name: group, span: 1 });
  }

  return (
    <figure className="space-y-4 rounded-lg border border-neutral-200 p-4 leading-5 dark:border-neutral-800">
      {scenarios.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              aria-pressed={scenario.id === scenarioId}
              onClick={() => {
                setScenarioId(scenario.id);
                goTo(0);
              }}
              className="rounded-full border border-neutral-300 px-3 py-1 text-xs text-neutral-600 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background dark:border-neutral-700 dark:text-neutral-400"
            >
              {scenario.label}
            </button>
          ))}
        </div>
      )}

      <div ref={trackRef} className="overflow-x-auto">
        <div
          className="grid gap-x-1 gap-y-1.5 text-[11px] leading-4"
          style={{ gridTemplateColumns: `4rem repeat(${steps.length}, minmax(3.5rem, 1fr))` }}
        >
          <span />
          {groups.map((group, index) => (
            <span
              key={index}
              style={{ gridColumn: `span ${group.span}` }}
              className="border-b-2 border-neutral-300 px-0.5 pb-1 text-center text-neutral-500 dark:border-neutral-700"
            >
              {group.name}
            </span>
          ))}
          {LANES.map((lane) => (
            <LaneRow key={lane.id} lane={lane} steps={steps} current={position.index} onSelect={goTo} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={controlClass} disabled={position.index === 0} onClick={() => goTo(position.index - 1)}>
          이전
        </button>
        <button
          type="button"
          className={controlClass}
          disabled={isLast}
          onClick={() => {
            setPlaying(false);
            next();
          }}
        >
          다음
        </button>
        <button
          type="button"
          className={controlClass}
          onClick={() => {
            if (!playing && isLast) setPosition({ index: 0, round: 0 });
            setPlaying(!playing);
          }}
        >
          {playing ? "멈추기" : "재생"}
        </button>
        <span className="text-xs tabular-nums text-neutral-500">
          {position.index + 1} / {steps.length}
          {position.round > 0 && ` · ${position.round + 1}번째 반복`}
        </span>
      </div>

      {/* 단계를 넘겨도 아래 내용이 움직이지 않게 높이를 확보한다 */}
      <div className="min-h-18 text-sm leading-6">
        <p className="font-semibold">
          {position.index + 1}. {step.title}
          {step.backTo && (
            <span className="ml-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              ↩ {step.backTo}번으로 되돌아갑니다
            </span>
          )}
        </p>
        <p className="text-neutral-600 dark:text-neutral-400">{step.detail}</p>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <StateBox label="마이크로태스크 큐" items={step.micro} />
        <StateBox label="태스크 큐" items={step.tasks} />
        <StateBox label="DOM" items={[step.dom]} />
        <StateBox label={step.dom === step.screen ? "화면" : "화면 (DOM과 다름)"} items={[step.screen]} differs={step.dom !== step.screen} />
      </dl>

      {caption && (
        <figcaption className="border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function LaneRow({
  lane,
  steps,
  current,
  onSelect,
}: {
  lane: (typeof LANES)[number];
  steps: FlowScenario["steps"];
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <>
      <span className="flex items-center gap-1.5 font-medium">
        <span className={`h-4 w-1 shrink-0 rounded-full ${LANE_BAR[lane.id]}`} />
        {lane.label}
      </span>
      {steps.map((step, index) => {
        if (step.lane !== lane.id) {
          return <span key={index} className="my-auto h-px bg-neutral-200 dark:bg-neutral-800" />;
        }
        const state =
          index === current
            ? `font-semibold text-foreground ${CURRENT[lane.id]}`
            : index < current
              ? "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400"
              : "border-dashed border-neutral-300 text-neutral-400 dark:border-neutral-700 dark:text-neutral-500";
        return (
          <button
            key={index}
            type="button"
            aria-current={index === current ? "step" : undefined}
            onClick={() => onSelect(index)}
            className={`min-h-14 rounded border px-0.5 py-1 break-keep ${state}`}
          >
            <span className={`block text-[10px] ${step.bad ? "text-rose-600 dark:text-rose-400" : ""}`}>
              {step.bad ? `! ${index + 1}` : index + 1}
            </span>
            {step.title}
          </button>
        );
      })}
    </>
  );
}

function StateBox({ label, items = [], differs }: { label: string; items?: string[]; differs?: boolean }) {
  return (
    <div
      className={`min-h-16 rounded border p-2 ${
        differs ? "border-rose-300 dark:border-rose-800" : "border-neutral-200 dark:border-neutral-800"
      }`}
    >
      <dt className={differs ? "text-rose-600 dark:text-rose-400" : "text-neutral-500"}>{label}</dt>
      <dd className="mt-1 space-y-0.5 break-keep">
        {items.length === 0 ? <span className="text-neutral-400">비어 있음</span> : items.map((item) => <p key={item}>{item}</p>)}
      </dd>
    </div>
  );
}
