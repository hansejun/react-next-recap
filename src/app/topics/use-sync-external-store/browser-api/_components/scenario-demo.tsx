"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import {
  CONSUMERS,
  METRIC,
  VARIANTS,
  VARIANT_LABEL,
  type Variant,
} from "./metrics";
import {
  countMissed,
  countRender,
  createSession,
  recordCommit,
  type FakeMedia,
  type Session,
} from "./session";
import { useMediaEffectSync, useMediaLazyInit, useMediaStore } from "./scenario-hooks";

const HOOKS = {
  effectSync: useMediaEffectSync,
  lazyInit: useMediaLazyInit,
  store: useMediaStore,
} as const;

function Probe({
  variant,
  index,
  media,
  session,
}: {
  variant: Variant;
  index: number;
  media: FakeMedia;
  session: Session;
}) {
  const useMedia = HOOKS[variant];
  const matches = useMedia(media);
  // 측정용: 렌더 횟수를 센다
  countRender(session, variant);
  // 측정용: 커밋될 때마다 화면 값과 실제 값을 비교한다
  useLayoutEffect(() => {
    recordCommit(session, variant, index, matches);
  });
  return (
    <span className="rounded border border-neutral-300 px-1.5 py-0.5 text-xs dark:border-neutral-700">
      {matches ? "데스크톱" : "모바일"}
    </span>
  );
}

/** 소비자들이 렌더·커밋된 뒤(layout 단계)에 값을 바꿔, 구독 직전의 변경을 흉내 낸다 */
function Disruptor({ media, race }: { media: FakeMedia; race: boolean }) {
  useLayoutEffect(() => {
    if (race) media.set(true);
  }, [media, race]);
  return null;
}

interface Snapshot {
  renders: number;
  wrongCommits: number;
  missed: number;
  listeners: number;
}

function readStats(session: Session, variant: Variant): Snapshot {
  return {
    renders: session.renders[variant],
    wrongCommits: session.wrongCommits[variant],
    missed: countMissed(session, variant),
    listeners: session.media[variant].listenerCount,
  };
}

/** 측정 대상과 떨어진 컴포넌트에서 폴링한다. 이 state가 바뀌어도 소비자는 다시 렌더되지 않는다 */
function useStats(session: Session | null) {
  const [stats, setStats] = useState<Record<Variant, Snapshot> | null>(null);
  useEffect(() => {
    if (!session) return;
    const poll = () =>
      setStats(Object.fromEntries(VARIANTS.map((v) => [v, readStats(session, v)])) as Record<Variant, Snapshot>);
    poll();
    const id = setInterval(poll, 150);
    return () => clearInterval(id);
  }, [session]);
  return stats;
}

// 마운트 시나리오는 첫 화면이 맞았는지, 직후 변경 시나리오는 변경을 받아 최종 화면이 맞는지가 핵심이다.
// (직후 변경 시나리오에서는 모든 방식이 첫 커밋에서 틀리므로 잘못 커밋된 횟수로는 구별되지 않는다)
function verdict(s: Snapshot | undefined, race: boolean): { tone: DemoTone; label: string } {
  if (!s) return { tone: "neutral", label: "마운트 전" };
  if (race) {
    return s.missed > 0
      ? { tone: "bad", label: `변경을 놓쳐 계속 틀림 (${s.missed}개)` }
      : { tone: "good", label: "변경을 받아 화면이 맞음" };
  }
  return s.wrongCommits > 0
    ? { tone: "bad", label: `첫 화면이 틀림 (잘못 커밋 ${s.wrongCommits}회)` }
    : { tone: "good", label: "첫 화면이 맞음" };
}

const STAT_ROWS = [
  ["renders", "mountRenders", METRIC.mountRenders.name],
  ["wrongCommits", "wrongCommits", METRIC.wrongCommits.name],
  ["missed", "missed", METRIC.missed.name],
  ["listeners", "listeners", METRIC.listeners.name],
] as const;

/**
 * 방식 하나의 카드. 소비자(children)는 부모가 만든 요소 그대로 받으므로,
 * 이 카드의 폴링 state가 바뀌어도 소비자는 다시 렌더되지 않는다.
 */
function ColumnCard({
  variant,
  session,
  children,
}: {
  variant: Variant;
  session: Session | null;
  children: ReactNode;
}) {
  const stats = useStats(session)?.[variant];
  const { tone, label } = verdict(stats, session?.race ?? false);
  return (
    <div className={`flex flex-col gap-3 rounded-lg border p-3 ${DEMO_TONE[tone].card}`}>
      <p className="text-sm font-semibold">{VARIANT_LABEL[variant]}</p>
      <div className="flex min-h-14 flex-wrap content-start gap-1">{children}</div>
      <dl className="space-y-1 text-xs">
        {STAT_ROWS.map(([key, id, name]) => (
          <div key={key} className="flex justify-between gap-2">
            <dt className="text-neutral-600 dark:text-neutral-400">{name}</dt>
            <dd data-stat={`${id}-${variant}`} className="font-mono text-sm font-semibold tabular-nums">
              {stats ? stats[key] : "-"}
            </dd>
          </div>
        ))}
      </dl>
      <p className={`mt-auto flex min-h-10 items-center rounded px-2 py-1 text-xs leading-4 font-medium ${DEMO_TONE[tone].pill}`}>
        {label}
      </p>
    </div>
  );
}

function ScenarioResult({ session, label }: { session: Session | null; label: string }) {
  const stats = useStats(session);
  if (!stats) {
    return (
      <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
        <span className="text-neutral-600 dark:text-neutral-400">
          위의 버튼을 눌러 세 방식을 마운트해 보세요. 어느 방식의 화면이 틀렸는지 여기에 알려 줍니다.
        </span>
      </DemoResult>
    );
  }
  const num = "mx-0.5 font-mono text-xl font-semibold tabular-nums";
  const bad = "text-rose-700 dark:text-rose-300";
  const good = "text-emerald-700 dark:text-emerald-300";
  const race = session?.race ?? false;
  const count = VARIANTS.filter((v) => (race ? stats[v].missed > 0 : stats[v].wrongCommits > 0)).length;
  return (
    <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
      <span className="font-semibold">{label}.</span>{" "}
      <span className="whitespace-nowrap">
        {race ? "변경을 놓쳐 계속 틀린 방식" : "첫 화면이 틀린 방식"}
        <span className={`${num} ${count > 0 ? bad : good}`}>{count}</span>개
      </span>
    </DemoResult>
  );
}

export function ScenarioDemo() {
  const [run, setRun] = useState<{ id: number; session: Session; label: string } | null>(null);

  function start(initial: boolean, race: boolean, label: string) {
    setRun((prev) => ({ id: (prev?.id ?? 0) + 1, session: createSession(initial, race), label }));
  }

  return (
    <LiveDemo
      title="같은 값을 읽는 컴포넌트 5개, 세 가지 방식"
      task="먼저 '마운트'를 눌러 보세요. 이어서 '마운트 직후 변경'을 눌러 방식마다 화면이 맞는지 비교해 보세요."
    >
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" data-action="mount" onClick={() => start(true, false, "값이 데스크톱인 채로 마운트했습니다")}>
          마운트 (실제 값: 데스크톱)
        </DemoButton>
        <DemoButton data-action="race" onClick={() => start(false, true, "마운트 직후 값이 모바일에서 데스크톱으로 바뀌었습니다")}>
          마운트 직후 변경 (모바일 → 데스크톱)
        </DemoButton>
        <DemoButton
          data-action="toggle"
          disabled={!run}
          onClick={() => {
            if (!run) return;
            for (const variant of VARIANTS) {
              const media = run.session.media[variant];
              media.set(!media.matches);
            }
          }}
        >
          실제 값 뒤집기
        </DemoButton>
      </div>
      <div key={run?.id ?? 0} className="grid gap-3 sm:grid-cols-3">
        {VARIANTS.map((variant) => (
          <ColumnCard key={variant} variant={variant} session={run?.session ?? null}>
            {run ? (
              <>
                {Array.from({ length: CONSUMERS }, (_, index) => (
                  <Probe key={index} variant={variant} index={index} media={run.session.media[variant]} session={run.session} />
                ))}
                <Disruptor media={run.session.media[variant]} race={run.session.race} />
              </>
            ) : (
              <span className="text-sm text-neutral-500">마운트 전</span>
            )}
          </ColumnCard>
        ))}
      </div>
      <ScenarioResult session={run?.session ?? null} label={run?.label ?? ""} />
    </LiveDemo>
  );
}
