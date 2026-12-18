import { useLayoutEffect, useSyncExternalStore } from "react";
import { createStore, type Store } from "./store";

// 데모용 계측 코드. store.ts의 스토어와 훅에 "무슨 일이 언제 일어났는지"를 기록하는 줄만 더했다.
// 기록은 실제 호출이 일어난 순서대로 모듈 수준 배열에 쌓이고, 표시 컴포넌트는 별도 스토어(trace)로 읽는다.
// 그래서 기록을 보여 주는 일이 측정 대상(A, B)을 다시 렌더시키지 않는다.

export type Who = "A" | "B";
export type Kind = "store" | "compare" | "render" | "commit";
export type Verdict = "changed" | "same" | null;
export interface Entry {
  id: number;
  kind: Kind;
  text: string;
  verdict: Verdict;
}

interface State {
  count: number;
  step: number;
}

export interface TraceSnapshot {
  entries: Entry[];
  /** 초기화한 뒤 쌓인 커밋 횟수 */
  commits: Record<Who, number>;
  /** 이번 클릭에서 일어난 커밋 횟수 */
  clickCommits: Record<Who, number>;
  /** 이번 클릭의 이름. 없으면 아직 아무것도 누르지 않은 상태 */
  label: string | null;
  /** 클릭 직후 렌더·커밋이 끝나기를 기다리는 중 */
  pending: boolean;
}

const zero = (): Record<Who, number> => ({ A: 0, B: 0 });

const baseStore: Store<State> = createStore<State>({ count: 0, step: 1 });
export const getState = baseStore.getState;

let nextId = 0;
let entries: Entry[] = [];
let commits = zero();
let clickCommits = zero();
let label: string | null = null;
let pending = false;
let current: Who | null = null; // 지금 리스너 안에서 실행 중인 구독자
const committed: Record<Who, unknown> = { A: undefined, B: undefined }; // 화면에 반영된 마지막 값
const activeListeners = new Set<() => void>();

const traceListeners = new Set<() => void>();
let snapshot: TraceSnapshot = { entries, commits, clickCommits, label, pending };
// 서버 렌더와 하이드레이션 중에 읽는 값. 하이드레이션이 끝나기 전에 기록이 쌓여도 서버 HTML과 어긋나지 않게 항상 빈 기록이다.
const serverSnapshot: TraceSnapshot = { entries: [], commits: zero(), clickCommits: zero(), label: null, pending: false };

function emit() {
  snapshot = { entries: [...entries], commits, clickCommits, label, pending };
  traceListeners.forEach((listener) => listener());
}

let emitQueued = false;
// 렌더 중에는 표시 쪽 스토어를 건드리지 않는다. 기록만 쌓고 알림은 렌더 밖(마이크로태스크)으로 미룬다.
function emitSoon() {
  if (emitQueued) return;
  emitQueued = true;
  queueMicrotask(() => {
    emitQueued = false;
    emit();
  });
}

function log(kind: Kind, text: string, verdict: Verdict = null) {
  if (typeof window === "undefined") return;
  const last = entries[entries.length - 1];
  // 개발 모드 Strict Mode는 렌더 본문을 두 번 실행한다. 같은 렌더의 중복 기록은 한 줄로 합친다.
  if (kind === "render" && last?.kind === "render" && last.text === text) return;
  entries.push({ id: nextId++, kind, text, verdict });
  emitSoon();
}

export const traceStore = {
  subscribe(listener: () => void) {
    traceListeners.add(listener);
    return () => {
      traceListeners.delete(listener);
    };
  },
  getSnapshot: () => snapshot,
  getServerSnapshot: () => serverSnapshot,
};

export function resetTrace() {
  entries = [];
  commits = zero();
  clickCommits = zero();
  label = null;
  pending = false;
  emit();
}

/** 클릭 한 번 = 기록 한 번. 기록을 새로 시작하고 fn 안의 setState 호출을 실제로 실행한다. */
export function runAction(name: string, fn: (set: (patch: Partial<State>, text: string) => void) => void) {
  entries = [];
  clickCommits = zero();
  label = name;
  pending = true;
  const set = (patch: Partial<State>, text: string) => {
    log("store", `setState(${text}) 호출`);
    log("store", `스토어가 리스너 ${activeListeners.size}개를 차례로 동기 호출`);
    baseStore.setState(patch);
    log("store", "setState 반환. 리스너 호출은 끝났고 렌더는 아직 시작 전");
  };
  fn(set);
  emit();
  // 렌더와 커밋은 핸들러가 끝난 뒤에 일어난다. 잠시 기다린 다음 결과를 확정한다.
  setTimeout(() => {
    pending = false;
    emit();
  }, 60);
}

const subscribers: Partial<Record<Who, (listener: () => void) => () => void>> = {};

// React가 넘긴 리스너를 감싼다. 리스너가 실행되는 동안에는 current가 이 구독자를 가리킨다.
function subscribeFor(who: Who) {
  return (subscribers[who] ??= (listener) => {
    const wrapped = () => {
      current = who;
      try {
        listener();
      } finally {
        current = null;
      }
    };
    activeListeners.add(wrapped);
    const unsubscribe = baseStore.subscribe(wrapped);
    return () => {
      activeListeners.delete(wrapped);
      unsubscribe();
    };
  });
}

const show = (value: unknown) => String(value);

/** store.ts의 useStore와 같은 구조. 이름과 기록만 더했다. */
export function useTracedStore<S>(who: Who, selector: (state: State) => S): S {
  const getSnapshot = () => {
    const value = selector(baseStore.getState());
    // 스토어의 리스너 안에서 불린 getSnapshot만 "비교"로 기록한다. 렌더 중·커밋 후 호출은 따로 적지 않는다.
    if (current === who) {
      const same = Object.is(value, committed[who]);
      log(
        "compare",
        `${who}의 리스너 → getSnapshot() = ${show(value)} (화면의 값 ${show(committed[who])}, ${same ? "같음 → 렌더 안 함" : "다름 → 렌더 예약"})`,
        same ? "same" : "changed",
      );
    }
    return value;
  };
  const value = useSyncExternalStore(subscribeFor(who), getSnapshot, getSnapshot);

  log("render", `${who} 렌더. 렌더 중 getSnapshot() = ${show(value)}`);
  useLayoutEffect(() => {
    committed[who] = value;
    commits = { ...commits, [who]: commits[who] + 1 };
    clickCommits = { ...clickCommits, [who]: clickCommits[who] + 1 };
    log("commit", `${who} 커밋 (useLayoutEffect). 화면에 ${show(value)}`);
  });
  return value;
}
