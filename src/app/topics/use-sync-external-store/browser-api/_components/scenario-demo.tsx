"use client";

import { useEffect, useLayoutEffect, useState } from "react";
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

const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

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
    <span className="rounded border border-neutral-200 px-1.5 py-0.5 text-xs dark:border-neutral-800">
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

function Column({ variant, session }: { variant: Variant; session: Session }) {
  const media = session.media[variant];
  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="text-xs font-medium">{VARIANT_LABEL[variant]}</p>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: CONSUMERS }, (_, index) => (
          <Probe key={index} variant={variant} index={index} media={media} session={session} />
        ))}
      </div>
      <Disruptor media={media} race={session.race} />
    </div>
  );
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

/** 측정 대상의 형제로 두고 폴링한다. 이 state가 바뀌어도 소비자는 다시 렌더되지 않는다 */
function Stats({ session }: { session: Session | null }) {
  const [stats, setStats] = useState<Record<Variant, Snapshot> | null>(null);
  useEffect(() => {
    if (!session) return;
    const poll = () =>
      setStats(Object.fromEntries(VARIANTS.map((v) => [v, readStats(session, v)])) as Record<Variant, Snapshot>);
    poll();
    const id = setInterval(poll, 150);
    return () => clearInterval(id);
  }, [session]);

  const columns = [
    ["renders", "mountRenders", METRIC.mountRenders.name],
    ["wrongCommits", "wrongCommits", METRIC.wrongCommits.name],
    ["missed", "missed", METRIC.missed.name],
    ["listeners", "listeners", METRIC.listeners.name],
  ] as const;

  return (
    <table className="w-full text-left text-xs">
      <thead className="border-b border-neutral-300 text-neutral-500 dark:border-neutral-700">
        <tr>
          <th className="py-1.5 pr-3 font-medium">방식</th>
          {columns.map(([, , name]) => (
            <th key={name} className="py-1.5 pr-3 text-right font-medium">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {VARIANTS.map((variant) => (
          <tr key={variant}>
            <td className="py-1.5 pr-3">{VARIANT_LABEL[variant]}</td>
            {columns.map(([key, id]) => (
              <td
                key={key}
                data-stat={`${id}-${variant}`}
                className="py-1.5 pr-3 text-right font-mono tabular-nums"
              >
                {stats ? stats[variant][key] : "-"}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ScenarioDemo() {
  const [run, setRun] = useState<{ id: number; session: Session } | null>(null);

  function start(initial: boolean, race: boolean) {
    setRun((prev) => ({ id: (prev?.id ?? 0) + 1, session: createSession(initial, race) }));
  }

  return (
    <div className="space-y-4 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex flex-wrap gap-2">
        <button type="button" data-action="mount" className={buttonClass} onClick={() => start(true, false)}>
          마운트 (실제 값: 데스크톱)
        </button>
        <button type="button" data-action="race" className={buttonClass} onClick={() => start(false, true)}>
          마운트 직후 변경 (모바일 → 데스크톱)
        </button>
        <button
          type="button"
          data-action="toggle"
          className={buttonClass}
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
        </button>
      </div>
      {run && (
        <div key={run.id} className="grid gap-3 sm:grid-cols-3">
          {VARIANTS.map((variant) => (
            <Column key={variant} variant={variant} session={run.session} />
          ))}
        </div>
      )}
      <Stats session={run?.session ?? null} />
    </div>
  );
}
