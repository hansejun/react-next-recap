// 시도 결과를 모으는 작은 스토어. 지표 패널(Stats)이 useSyncExternalStore로 읽는다.

export type Variant = "bad" | "good";

export interface Results {
  trials: number;
  /** 서로 다른 값이 한 화면에 커밋된 시도 수 */
  torn: number;
  /** 한 커밋 안에서 본 서로 다른 값 개수의 최댓값 */
  maxDistinct: number;
  commitTimes: number[];
  longTasks: number[];
}

const empty: Results = { trials: 0, torn: 0, maxDistinct: 0, commitTimes: [], longTasks: [] };

export function createResultsStore() {
  let results = empty;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => results,
    getServerSnapshot: () => empty,
    record(trial: { distinct: number; commitTime: number; longTask: number }) {
      // 새 객체로 교체해야 구독자가 변화를 알아챈다
      results = {
        trials: results.trials + 1,
        torn: results.torn + (trial.distinct > 1 ? 1 : 0),
        maxDistinct: Math.max(results.maxDistinct, trial.distinct),
        commitTimes: [...results.commitTimes, trial.commitTime],
        longTasks: [...results.longTasks, trial.longTask],
      };
      emit();
    },
    reset() {
      results = empty;
      emit();
    },
  };
}

export const resultsStores = {
  bad: createResultsStore(),
  good: createResultsStore(),
};

export function median(xs: number[]) {
  if (xs.length === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}
