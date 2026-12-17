"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { useMediaQuery, useOnlineStatus } from "./media-store";

const QUERY = "(min-width: 768px)";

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
    <span className="rounded border border-neutral-300 px-2 py-1 text-sm font-medium dark:border-neutral-700">
      {matches ? "데스크톱 레이아웃" : "모바일 레이아웃"}
    </span>
  );
}

const KIND_LABEL: Record<Kind, string> = { effect: "useState(false) + effect", store: "useSyncExternalStore" };

const formatLog = (values: boolean[]) => values.map((v) => (v ? "데스크톱" : "모바일")).join(" → ") || "-";

/** 커밋된 값의 순서를 폴링한다. 측정 대상(Probe)과 떨어져 있어 소비자를 다시 렌더시키지 않는다. */
function useLogText(log: Log) {
  const [text, setText] = useState({ effect: "-", store: "-" });
  useEffect(() => {
    const poll = () => setText({ effect: formatLog(log.effect), store: formatLog(log.store) });
    poll();
    const id = setInterval(poll, 200);
    return () => clearInterval(id);
  }, [log]);
  return { text, values: log };
}

// 첫 커밋과 마지막 커밋이 다르면 사용자가 틀린 화면을 잠깐 봤다는 뜻이다
function judge(values: boolean[]): { tone: DemoTone; label: string } {
  if (values.length === 0) return { tone: "neutral", label: "마운트 전" };
  if (values.length > 1 && values[0] !== values[values.length - 1]) {
    return { tone: "bad", label: "틀린 값이 먼저 커밋된 뒤 고쳐짐" };
  }
  return { tone: "good", label: "처음부터 맞는 값" };
}

function KindCard({ kind, log, children }: { kind: Kind; log: Log; children: ReactNode }) {
  const { text } = useLogText(log);
  const { tone, label } = judge(log[kind]);
  return (
    <div className={`flex flex-col gap-3 rounded-lg border p-3 ${DEMO_TONE[tone].card}`}>
      <p className="text-sm font-semibold">{KIND_LABEL[kind]}</p>
      <div>{children}</div>
      <div>
        <p className="text-xs text-neutral-600 dark:text-neutral-400">커밋된 값의 순서</p>
        <p className="font-mono text-sm font-semibold" data-stat={`real-log-${kind}`}>
          {text[kind]}
        </p>
      </div>
      <p className={`mt-auto flex min-h-10 items-center rounded px-2 py-1 text-xs leading-4 font-medium ${DEMO_TONE[tone].pill}`}>
        {label}
      </p>
    </div>
  );
}

function RealResult({ log }: { log: Log }) {
  useLogText(log);
  const effect = judge(log.effect);
  const store = judge(log.store);
  return (
    <DemoResult className="min-h-[5.5rem] max-sm:min-h-28">
      {log.effect.length === 0 ? (
        <span className="text-neutral-600 dark:text-neutral-400">
          아직 마운트 전입니다. 위의 버튼을 누르면 두 방식이 커밋한 값의 순서를 비교해 줍니다.
        </span>
      ) : (
        <>
          <span className="font-semibold">다시 마운트했습니다.</span> useState + effect는{" "}
          <span className={effect.tone === "bad" ? "font-semibold text-rose-700 dark:text-rose-300" : "font-semibold text-emerald-700 dark:text-emerald-300"}>
            {effect.label}
          </span>
          , useSyncExternalStore는{" "}
          <span className={store.tone === "bad" ? "font-semibold text-rose-700 dark:text-rose-300" : "font-semibold text-emerald-700 dark:text-emerald-300"}>
            {store.label}
          </span>
          . <span className="text-neutral-600 dark:text-neutral-400">(창 너비가 768px 미만이면 차이가 나지 않습니다)</span>
        </>
      )}
    </DemoResult>
  );
}

function Run() {
  const [log] = useState<Log>(() => ({ effect: [], store: [] }));
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <KindCard kind="effect" log={log}>
          <Probe kind="effect" log={log} />
        </KindCard>
        <KindCard kind="store" log={log}>
          <Probe kind="store" log={log} />
        </KindCard>
      </div>
      <RealResult log={log} />
    </>
  );
}

function OnlineBadge() {
  const online = useOnlineStatus();
  return (
    <span data-stat="online" className="rounded border border-neutral-300 px-2 py-1 text-sm font-medium dark:border-neutral-700">
      {online ? "온라인" : "오프라인"}
    </span>
  );
}

export function RealMediaDemo() {
  const [run, setRun] = useState(0);
  return (
    <LiveDemo
      title="진짜 matchMedia로 확인"
      task="'클라이언트에서 다시 마운트'를 눌러 보세요. 두 방식이 처음 커밋한 값이 다릅니다."
    >
      <div>
        <DemoButton variant="primary" data-action="remount" onClick={() => setRun((n) => n + 1)}>
          클라이언트에서 다시 마운트
        </DemoButton>
      </div>
      <Run key={run} />
      <div className="space-y-2 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          기준은 <code>{QUERY}</code>입니다. 브라우저 창 너비를 768px 위아래로 바꿔 보거나, 개발자 도구의 Network 탭에서
          Offline을 켜 보세요.
        </p>
        <div className="flex items-center gap-2 text-sm">
          네트워크 상태 <OnlineBadge />
        </div>
      </div>
    </LiveDemo>
  );
}
