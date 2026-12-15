"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useMediaQuery, useOnlineStatus } from "./media-store";

const QUERY = "(min-width: 768px)";
const buttonClass =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

type Kind = "effect" | "store";
type Log = Record<Kind, boolean[]>;

/** bad: useState(false) + effect */
function useMediaEffect(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 이 글이 보여 주려는 bad case
    setMatches(media.matches);
    const onChange = () => setMatches(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

function Probe({ kind, log }: { kind: Kind; log: Log }) {
  const useMedia = kind === "effect" ? useMediaEffect : useMediaQuery;
  const matches = useMedia(QUERY);
  // 측정용: 커밋된 값을 순서대로 기록한다
  useLayoutEffect(() => {
    log[kind].push(matches);
  });
  return (
    <span className="rounded border border-neutral-200 px-2 py-1 text-xs dark:border-neutral-800">
      {matches ? "데스크톱 레이아웃" : "모바일 레이아웃"}
    </span>
  );
}

function LogView({ log }: { log: Log }) {
  const [text, setText] = useState({ effect: "-", store: "-" });
  useEffect(() => {
    const format = (values: boolean[]) => values.map((v) => (v ? "데스크톱" : "모바일")).join(" → ") || "-";
    const poll = () => setText({ effect: format(log.effect), store: format(log.store) });
    poll();
    const id = setInterval(poll, 200);
    return () => clearInterval(id);
  }, [log]);
  return (
    <dl className="space-y-1 font-mono text-xs">
      <div className="flex gap-2">
        <dt className="w-28 shrink-0 text-neutral-500">useState + effect</dt>
        <dd data-stat="real-log-effect">{text.effect}</dd>
      </div>
      <div className="flex gap-2">
        <dt className="w-28 shrink-0 text-neutral-500">useSyncExternalStore</dt>
        <dd data-stat="real-log-store">{text.store}</dd>
      </div>
    </dl>
  );
}

function Run() {
  const [log] = useState<Log>(() => ({ effect: [], store: [] }));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Probe kind="effect" log={log} />
        <Probe kind="store" log={log} />
      </div>
      <p className="text-xs text-neutral-500">커밋된 값의 순서</p>
      <LogView log={log} />
    </div>
  );
}

function OnlineBadge() {
  const online = useOnlineStatus();
  return (
    <span
      data-stat="online"
      className="rounded border border-neutral-200 px-2 py-1 text-xs dark:border-neutral-800"
    >
      {online ? "온라인" : "오프라인"}
    </span>
  );
}

export function RealMediaDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="space-y-4 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-xs text-neutral-500">
        기준: <code>{QUERY}</code> · 브라우저 창 너비를 768px 위아래로 바꿔 보거나, 개발자 도구의 Network 탭에서
        Offline을 켜 보자.
      </p>
      <Run key={run} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" data-action="remount" className={buttonClass} onClick={() => setRun((n) => n + 1)}>
          클라이언트에서 다시 마운트
        </button>
        <OnlineBadge />
      </div>
    </div>
  );
}
