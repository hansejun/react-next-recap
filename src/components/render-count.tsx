"use client";

// 데모에서 "어느 컴포넌트가 다시 렌더됐는지"를 보여 주는 공용 표시.
// 기록은 React 밖 스토어에 두고 표시 컴포넌트만 구독하므로, 표시가 바뀌어도 측정 대상은 다시 렌더되지 않는다.
//
// 사용 예
//   const log = createRenderLog(["volume", "title"]);        // 모듈 최상위에서 만든다
//
//   function Volume() {
//     const [volume, setVolume] = useState(5);
//     useRenderCount(log, "volume", String(volume));         // 화면에 보여 주는 값만 넘긴다
//     return (
//       <RenderCard log={log} id="volume" title="볼륨" value={volume}>
//         <DemoButton onClick={() => { log.mark("볼륨 올리기"); setVolume((v) => v + 1); }}>+1</DemoButton>
//       </RenderCard>
//     );
//   }
//
//   <LiveDemo task="…" action={<RenderResetButton log={log} />}>
//     <Volume /> <Title />
//     <RenderResult log={log} idle="+1 버튼을 눌러 보세요." />
//   </LiveDemo>
//
// - 작은 자리(목록 항목 등)에는 <RenderBadge log={log} id={todo.id} compact />를 쓴다.
// - 실행 중에 늘어나는 목록은 createRenderLog<string>([])로 만든다.
// - 한 페이지에 기록이 둘 이상이면 createRenderLog(ids, "이름")으로 data-stat, data-action을 구분한다.
// - useSnapshot·useTracked처럼 읽은 속성을 추적하는 값은, value를 만들 때 읽은 속성도 추적 대상이 된다.

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, type DemoTone } from "@/components/live-demo";

// commits: 렌더가 화면에 반영된 횟수, changes: 그중 보여 주는 값이 달라졌거나 새로 나타난 횟수.
// base: 가장 최근 조작 직전의 값. 조작 전후의 차이로 결과를 계산하므로 개발(Strict Mode)과 프로덕션에서 같게 보인다.
interface View {
  commits: Record<string, number>;
  changes: Record<string, number>;
  base: Pick<View, "commits" | "changes"> | null;
  label: string;
}

// 서버 렌더와 hydration에서 쓰는 고정 스냅샷
const SERVER_VIEW: View = { commits: {}, changes: {}, base: null, label: "" };

export interface RenderSummary<Id extends string = string> {
  /** mark()에 넘긴 조작 이름 */
  label: string;
  rendered: Id[];
  changed: Id[];
  /** 값은 그대로인데 렌더된 것 */
  wasted: Id[];
}

export interface RenderLog<Id extends string = string> {
  name?: string;
  /** 조작 직전에 불러 기준점을 잡는다 */
  mark(label: string): void;
  /** 횟수와 결과를 초기화한다 */
  reset(): void;
  record(id: Id, changed: boolean, mounted: boolean): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): View;
}

export function createRenderLog<Id extends string>(ids: readonly Id[], name?: string): RenderLog<Id> {
  const zero = () => Object.fromEntries(ids.map((id) => [id, 0]));
  const emptyView = (): View => ({ commits: zero(), changes: zero(), base: null, label: "" });
  const listeners = new Set<() => void>();
  let view = emptyView();

  const setView = (next: View) => {
    view = next;
    listeners.forEach((listener) => listener());
  };
  const reset = () => setView(emptyView());

  return {
    name,
    reset,
    mark(label) {
      setView({ ...view, base: { commits: view.commits, changes: view.changes }, label });
    },
    record(id, changed, mounted) {
      // 조작 뒤에 처음 나타난 것(새 목록 항목)은 값이 바뀐 것으로 센다
      const counted = changed || (mounted && view.base !== null);
      setView({
        ...view,
        commits: { ...view.commits, [id]: (view.commits[id] ?? 0) + 1 },
        changes: counted ? { ...view.changes, [id]: (view.changes[id] ?? 0) + 1 } : view.changes,
      });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        // 다른 글로 옮겨 표시가 모두 사라지면 비운다. Strict Mode는 곧바로 다시 구독하므로 한 박자 뒤에 확인한다.
        setTimeout(() => {
          if (listeners.size === 0) view = emptyView();
        });
      };
    },
    getSnapshot: () => view,
  };
}

function useView<Id extends string>(log: RenderLog<Id>) {
  return useSyncExternalStore(log.subscribe, log.getSnapshot, () => SERVER_VIEW);
}

/** 렌더가 커밋될 때마다 횟수를 센다. value는 컴포넌트가 화면에 보여 주는 값이다. */
export function useRenderCount<Id extends string>(log: RenderLog<Id>, id: NoInfer<Id>, value: string) {
  const prev = useRef<{ id: string; value: string } | null>(null);
  useEffect(() => {
    const mounted = prev.current === null || prev.current.id !== id;
    const changed = !mounted && prev.current?.value !== value;
    prev.current = { id, value };
    log.record(id, changed, mounted);
  });
}

function summarize<Id extends string>(view: View): RenderSummary<Id> | null {
  const { base } = view;
  if (!base) return null;
  const ids = Object.keys(view.commits) as Id[];
  const rendered = ids.filter((id) => view.commits[id] > (base.commits[id] ?? 0));
  const changed = rendered.filter((id) => (view.changes[id] ?? 0) > (base.changes[id] ?? 0));
  return { label: view.label, rendered, changed, wasted: rendered.filter((id) => !changed.includes(id)) };
}

const STATE_VIEW = {
  idle: { tone: "neutral", label: "조작 전" },
  changed: { tone: "good", label: "값이 바뀌어 렌더" },
  wasted: { tone: "bad", label: "값은 그대로인데 렌더" },
  none: { tone: "neutral", label: "렌더 안 됨" },
} satisfies Record<string, { tone: DemoTone; label: string }>;

function stateOf(view: View, id: string) {
  const summary = summarize(view);
  if (!summary) return STATE_VIEW.idle;
  if (!summary.rendered.includes(id)) return STATE_VIEW.none;
  return summary.changed.includes(id) ? STATE_VIEW.changed : STATE_VIEW.wasted;
}

const statName = (log: { name?: string }, key: string) => (log.name ? `${log.name}-${key}` : key);

/** 렌더 횟수와 상태. 상태가 바뀌어도 높이는 같다. compact는 목록 항목처럼 작은 자리에 쓴다. */
export function RenderBadge<Id extends string>({
  log,
  id,
  compact,
}: {
  log: RenderLog<Id>;
  id: NoInfer<Id>;
  compact?: boolean;
}) {
  const view = useView(log);
  const { tone, label } = stateOf(view, id);
  const count = (
    <span
      className={`font-mono font-semibold text-foreground tabular-nums ${compact ? "" : "text-lg"}`}
      data-stat={statName(log, `renders-${id}`)}
    >
      {view.commits[id] ?? 0}
    </span>
  );

  if (compact) {
    return (
      <span className="inline-flex h-6 shrink-0 items-center gap-2 text-xs whitespace-nowrap text-neutral-600 dark:text-neutral-400">
        <span>렌더 {count}회</span>
        <span className={`inline-flex h-6 w-34 items-center justify-center rounded font-medium ${DEMO_TONE[tone].pill}`}>
          {label}
        </span>
      </span>
    );
  }
  return (
    <div className="mt-auto space-y-2 pt-3">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">렌더 {count}회</p>
      <p className={`flex min-h-10 items-center rounded px-2 py-1 text-xs leading-4 font-medium ${DEMO_TONE[tone].pill}`}>
        {label}
      </p>
    </div>
  );
}

/** 이름·값·버튼(children)과 렌더 표시를 담은 카드 */
export function RenderCard<Id extends string>({
  log,
  id,
  title,
  value,
  children,
}: {
  log: RenderLog<Id>;
  id: NoInfer<Id>;
  title: ReactNode;
  value?: ReactNode;
  children?: ReactNode;
}) {
  const { tone } = stateOf(useView(log), id);
  return (
    <div className={`flex min-w-0 flex-col rounded-lg border p-3 motion-safe:transition-colors ${DEMO_TONE[tone].card}`}>
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{title}</p>
      {value !== undefined && <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{value}</p>}
      {children && <div className="mt-3 flex min-h-9 flex-wrap gap-2">{children}</div>}
      <RenderBadge log={log} id={id} />
    </div>
  );
}

/** 방금 조작의 결과 한 문장. children에 함수를 넘기면 문장을 바꿀 수 있다(서버 컴포넌트에서는 함수를 넘길 수 없다). */
export function RenderResult<Id extends string>({
  log,
  idle,
  children,
}: {
  log: RenderLog<Id>;
  /** 조작 전 안내 */
  idle: ReactNode;
  children?: (summary: RenderSummary<NoInfer<Id>>) => ReactNode;
}) {
  const summary = summarize<Id>(useView(log));
  const num = "font-mono text-base font-semibold tabular-nums";
  return (
    <DemoResult className="min-h-20 md:min-h-[3.25rem]">
      {!summary ? (
        <span className="text-neutral-600 dark:text-neutral-400">{idle}</span>
      ) : children ? (
        children(summary)
      ) : (
        <>
          <span className="font-semibold">{summary.label}.</span> 바뀐 값은{" "}
          <span className={num}>{summary.changed.length}</span>개, 렌더된 카드는{" "}
          <span className={num} data-stat={statName(log, "rendered")}>
            {summary.rendered.length}
          </span>
          개, 불필요한 렌더는{" "}
          <span
            className={`${num} ${summary.wasted.length > 0 ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}
            data-stat={statName(log, "wasted")}
          >
            {summary.wasted.length}
          </span>
          개입니다.
        </>
      )}
    </DemoResult>
  );
}

export function RenderResetButton<Id extends string>({ log }: { log: RenderLog<Id> }) {
  return (
    <DemoButton variant="quiet" data-action={statName(log, "reset")} aria-label="렌더 횟수와 결과 초기화" onClick={log.reset}>
      초기화
    </DemoButton>
  );
}
